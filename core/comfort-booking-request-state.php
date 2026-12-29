<?php
require_once __DIR__.'/comfort-booking-reservations.php';
require_once __DIR__.'/comfort-booking-objects.php';
require_once __DIR__.'/comfort-booking-reward.php';
require_once __DIR__.'/comfort-booking-documents.php';
require_once __DIR__.'/comfort-booking-payments.php';

function cbr_is_request($connect, $id) {
    $r=$connect->getRow('SELECT id,id_obj,cb_submission_key FROM reckoning WHERE id=?i',(int)$id);
    if(!$r)throw new RuntimeException('Заявка не найдена.');
    if(!empty($r['cb_submission_key']))return true;
    $objects=cb_objects([$r],$failed);
    if($failed)throw new RuntimeException('Не удалось проверить канал объекта. Повторите позже.');
    return isset($objects[(int)$id]);
}
function cbr_documents_ready(array $data) {
    $b=$data['booking']??[];$c=$data['confirmation']??[];
    if(!empty($data['isDraft']) && ($b['status']??'')==='draft' && ($data['delivery']??'')==='not_sent' && empty($b['number']))return true;
    return in_array($b['status']??'',['new','modified'],true)
        && ($data['delivery']??'')==='confirmed' && !empty($c['externalNumber']) && empty($c['error'])
        && !empty($b['echoToken']) && hash_equals((string)$b['echoToken'],(string)($c['echoToken']??''))
        && ($c['status']??'')===$b['status'];
}
function cbr_lock(PDO $p,$id) {
    if($p->getAttribute(PDO::ATTR_DRIVER_NAME)!=='mysql')return;
    $q=$p->prepare('SELECT GET_LOCK(?,10)');$q->execute(['cbr-request-'.(int)$id]);
    if((int)$q->fetchColumn()!==1)throw new RuntimeException('Данные брони обновляются. Повторите действие.');
}
function cbr_unlock(PDO $p,$id) {
    if($p->getAttribute(PDO::ATTR_DRIVER_NAME)==='mysql'){$q=$p->prepare('SELECT RELEASE_LOCK(?)');$q->execute(['cbr-request-'.(int)$id]);}
}
/** The caller holds the request lock from BEFORE fetching the authenticated website response. */
function cbr_sync_request(PDO $p,$id,array $data) {
    $b=$data['booking']??null;if(!$b)return null;
    if(!empty($data['isDraft']) && ($b['status']??'')==='draft_closed')return cbr_sync_draft_closed($p,$id,$b);
    if(($b['status']??'')==='cancelled')return cbr_sync_cancelled($p,$id,$data);
    if(!in_array($b['status']??'',['new','modified'],true) && !(($b['status']??'')==='draft' && !empty($data['isDraft'])))throw new RuntimeException('Неизвестный статус брони.');
    $q=$p->prepare('SELECT * FROM reckoning WHERE id=?');$q->execute([$id]);$r=$q->fetch(PDO::FETCH_ASSOC);
    if(!$r||(string)$r['id_obj']!==(string)($b['hotelId']??''))throw new RuntimeException('Объект заявки не совпадает с бронью.');
    if((int)$r['active']===3)throw new RuntimeException('Заявка удалена. Требуется проверка.');
    $stay=$b['roomStays'][0]??[];$selection=$data['selection']??[];
    $arrival=DateTimeImmutable::createFromFormat('!Y-m-d',$b['arrivalDate']??'');
    $departure=DateTimeImmutable::createFromFormat('!Y-m-d',$b['departureDate']??'');
    $guests=$stay['guests']??[];$count=(int)($stay['adults']??0)+(int)($stay['children']??0);
    $price=$stay['total']['amountAfterTaxes']??null;
    if(count($b['roomStays']??[])!==1||!$arrival||!$departure||$arrival->format('Y-m-d')!==$b['arrivalDate']||$departure->format('Y-m-d')!==$b['departureDate']||$departure<=$arrival||$count<1||count($guests)!==$count||!is_numeric($price)||$price<0||$price>999999.99||empty($selection['roomId'])||empty($selection['rateId']))throw new RuntimeException('Некорректные данные брони; документы заблокированы.');
    foreach($guests as $g){
        if(empty($g['lastName'])||empty($g['firstName']))throw new RuntimeException('Не заполнены данные гостя.');
        foreach(['lastName','firstName','middleName'] as $field){
            $value=$g[$field]??'';
            if(!is_string($value)||preg_match('/[<>\x00-\x1f]/',$value))throw new RuntimeException('Недопустимые символы в данных гостя.');
        }
    }
    $q=$p->prepare('SELECT * FROM position_reck WHERE schet=? ORDER BY id');$q->execute([$id]);$positions=$q->fetchAll(PDO::FETCH_ASSOC);
    // A CB request represents exactly one roomStay. Never erase additional/manual services silently.
    if(count($positions)!==1||!empty($positions[0]['id_service']))throw new RuntimeException('Состав позиций заявки требует проверки перед синхронизацией.');
    $position=$positions[0];$guestIds=array_values(array_filter(array_map('intval',explode(',',(string)$r['rest']))));
    $people=[];foreach($guestIds as $gid){$q=$p->prepare('SELECT * FROM klient WHERE id=?');$q->execute([$gid]);$people[$gid]=$q->fetch(PDO::FETCH_ASSOC);}
    $used=[];$rest=[];$changed=false;
    foreach($guests as $i=>$g){
        $names=[trim($g['lastName']),trim($g['firstName']),trim($g['middleName']??'')];$found=0;
        foreach($people as $gid=>$person)if($person&&!isset($used[$gid])&&[$person['surname'],$person['name'],(string)$person['otch']]===$names){$found=$gid;break;}
        if(!$found){
            // Recover an interrupted MyISAM sync without creating duplicate guests; never rename a shared customer.
            $marker=json_encode(['cb_request'=>(int)$id,'guest_key'=>hash('sha256',json_encode([$i,$names,!empty($g['isChild']),$g['age']??null]))]);
            $q=$p->prepare('SELECT id FROM klient WHERE original_data=? LIMIT 1');$q->execute([$marker]);$found=(int)$q->fetchColumn();
            if(!$found){$q=$p->prepare('INSERT INTO klient (surname,name,otch,date_reg,original_data) VALUES (?,?,?,?,?)');$q->execute([$names[0],$names[1],$names[2],date('Y-m-d'),$marker]);$found=(int)$p->lastInsertId();}
        }
        $used[$found]=true;$rest[]=$found;
    }
    $target=['date_z'=>$b['arrivalDate'],'date_v'=>$b['departureDate'],'sum'=>number_format((float)$price,2,'.',''),'number_turist'=>$count,'rest'=>implode(',',$rest)];
    // Reconcile open financial states from the ordinary ledger, including delayed bank replies after repricing.
    $target['status']=(int)$r['status'];
    if (in_array((int)$r['status'],[3,4,5],true)) {
        $payment=cb_payment_summary($p,$id,$price);
        $target['status']=in_array($payment['state'],['paid','overpaid'],true)?5:($payment['state']==='partial'?4:3);
    }
    $pt=['id_room'=>(int)$selection['roomId'],'ratePlan'=>(string)$selection['rateId'],'sum'=>$target['sum'],'number'=>1,'type'=>3,'days'=>(int)$arrival->diff($departure)->days,'date_z'=>$target['date_z'],'add_one_day'=>1,'reward'=>CB_REWARD_PERCENT];
    foreach($target as $k=>$v)if((string)$r[$k]!== (string)$v)$changed=true;
    foreach($pt as $k=>$v)if($k==='reward' ? (float)$position[$k] !== (float)$v : (string)$position[$k] !== (string)$v)$changed=true;
    if(!$changed)return ['status'=>(int)$r['status'],'changed'=>false];
    // Durable before-image first: legacy CRM tables are MyISAM (no transactional rollback).
    $actor=0;foreach($data['history']??[] as $h)if(in_array($h['action']??'',['create','modify','draft-save'],true)){$actor=(int)($h['actor_id']??0);break;}
    $note=(!empty($data['isDraft'])?'Синхронизация предварительной заявки Comfort Booking':'Синхронизация брони Comfort Booking №'.$b['number']).'. До изменения: '.json_encode(['request'=>array_intersect_key($r,$target),'position'=>$position],JSON_UNESCAPED_UNICODE);
    $now=new DateTimeImmutable('now',new DateTimeZone('Europe/Moscow'));
    $q=$p->prepare('INSERT INTO history_schet (date,time,id_schet,id_user,new_status,new_status_san,note) VALUES (?,?,?,?,?,?,?)');$q->execute([$now->format('Y-m-d'),$now->format('H:i:s'),$id,$actor,$r['status'],$r['status_san'],$note]);
    $q=$p->prepare('UPDATE position_reck SET id_room=?,ratePlan=?,sum=?,number=?,type=?,days=?,date_z=?,add_one_day=?,reward=? WHERE id=? AND schet=?');$q->execute(array_merge(array_values($pt),[$position['id'],$id]));
    $q=$p->prepare('UPDATE reckoning SET date_z=?,date_v=?,sum=?,number_turist=?,rest=?,status=CASE WHEN status=? THEN ? ELSE status END WHERE id=?');$q->execute([$target['date_z'],$target['date_v'],$target['sum'],$target['number_turist'],$target['rest'],$r['status'],$target['status'],$id]);
    return ['status'=>$target['status'],'changed'=>true];
}
// Called with the request lock held. This local edit must never trigger a channel operation.
function cbr_save_position_note(PDO $p,$id,array $user,array $post) {
    $q=$p->prepare('SELECT id,id_user,active,type,id_obj,cb_submission_key,status,status_san FROM reckoning WHERE id=?');
    $q->execute([$id]);$r=$q->fetch(PDO::FETCH_ASSOC);
    if(!cbr_scope($user,$r,true) || !in_array((int)$r['active'],[0,1],true) || (int)$r['type']!==0)
        throw new DomainException('Нет доступа к редактированию позиции.');
    if(empty($r['cb_submission_key'])){
        $objects=cb_objects([$r],$failed);
        if($failed || !isset($objects[(int)$id]))throw new DomainException('Не удалось подтвердить объект Comfort Booking.');
    }
    $position=filter_var($post['positionId']??null,FILTER_VALIDATE_INT);
    $note=$post['note']??null;
    if(!$position || !is_string($note) || !preg_match('/\A[^<>\x00-\x08\x0b\x0c\x0e-\x1f\x{10000}-\x{10ffff}]*\z/u',$note))
        throw new DomainException('Введите примечание обычным текстом без HTML и эмодзи.');
    $note=trim(str_replace(["\r\n","\r"],"\n",$note));
    $q=$p->prepare('SELECT note FROM position_reck WHERE id=? AND schet=? AND id_room>0 AND COALESCE(id_service,0)=0');
    $q->execute([$position,$id]);$row=$q->fetch(PDO::FETCH_ASSOC);
    if(!$row || !is_string($post['revision']??null) || !hash_equals(hash('sha256',(string)$row['note']),$post['revision']))
        throw new DomainException('Позиция изменилась. Обновите заявку и повторите редактирование.');
    if((string)$row['note']===$note)return $note;
    $q=$p->prepare("UPDATE position_reck SET note=? WHERE id=? AND schet=? AND id_room>0 AND COALESCE(id_service,0)=0 AND COALESCE(note,'')=?");
    $q->execute([$note,$position,$id,(string)$row['note']]);
    if($q->rowCount()!==1)throw new DomainException('Позиция изменилась. Обновите заявку.');
    $now=new DateTimeImmutable('now',new DateTimeZone('Europe/Moscow'));
    $q=$p->prepare('INSERT INTO history_schet (date,time,id_schet,id_user,new_status,new_status_san,note) VALUES (?,?,?,?,?,?,?)');
    $q->execute([$now->format('Y-m-d'),$now->format('H:i:s'),$id,$user['id'],$r['status'],$r['status_san'],
        'Изменено примечание к номеру Comfort Booking. Было: '.cb_doc_escape($row['note'])]);
    return $note;
}
function cbr_document_data($connect,$id) {
    global $session_login,$id_rights;
    static $checked=[];
    if(array_key_exists((int)$id,$checked))return $checked[(int)$id];
    if(!cbr_is_request($connect,$id))return null;
    $p=cbr_db();$q=$p->prepare('SELECT id,id_user,active FROM reckoning WHERE id=?');$q->execute([$id]);$r=$q->fetch(PDO::FETCH_ASSOC);
    if(!cbr_scope(['id'=>(int)$session_login,'rights'=>(int)$id_rights],$r))throw new RuntimeException('Нет доступа к заявке.');
    cbr_lock($p,$id);
    // Keep the lock through document rendering, preventing a concurrent CRM modification.
    register_shutdown_function(function()use($p,$id){cbr_unlock($p,$id);});
    $data=cbr_request(['action'=>'detail','documentHotel'=>true,'requestId'=>(int)$id,'actor'=>(int)$session_login,'actorRights'=>(int)$id_rights]);
    if(!empty($data['isDraft']) && ($data['booking']['status']??'')==='draft_closed')throw new RuntimeException('Предварительная заявка закрыта.');
    if(!cbr_documents_ready($data))throw new RuntimeException('Документы доступны после подтверждения текущего создания или изменения брони TravelLine.');
    cbr_sync_request($p,$id,$data);
    $data['crmPaymentSummary']=cb_payment_summary($p,$id,$data['booking']['roomStays'][0]['total']['amountAfterTaxes']);
    $checked[(int)$id]=$data;
    return $data;
}
function cbr_document_guard($connect,$id,&$data=null,$voucher=false) {
    try{$data=cbr_document_data($connect,$id);if($voucher && !empty($data['isDraft']))throw new RuntimeException('Ваучер доступен после создания брони и подтверждения TravelLine.');return true;}
    catch(Throwable $e){http_response_code(409);echo '<p class="text-danger">'.htmlspecialchars($e instanceof PDOException?'Не удалось синхронизировать заявку. Повторите позже.':$e->getMessage(),ENT_QUOTES,'UTF-8').'</p>';return false;}
}
function cbr_ordinary_action_allowed($connect,$id) {
    try{if(!cbr_is_request($connect,$id))return true;$message='Отмена доступна только в блоке «Бронь Comfort Booking». Обычное удаление запрещено.';}
    catch(Throwable $e){$message='Не удалось проверить канал объекта. Действие не выполнено.';}
    http_response_code(409);echo htmlspecialchars($message,ENT_QUOTES,'UTF-8');return false;
}

/** Closing an inquiry does not send anything to the channel or refund money. */
function cbr_sync_draft_closed(PDO $p,$id,array $b) {
    $q=$p->prepare('SELECT id_obj,status,status_san,active FROM reckoning WHERE id=?');$q->execute([$id]);$r=$q->fetch(PDO::FETCH_ASSOC);
    if(!$r||(string)$r['id_obj']!==(string)$b['hotelId']||!empty($b['number']))throw new RuntimeException('Не удалось проверить предварительную заявку.');
    if((int)$r['status']===6)return ['status'=>6,'changed'=>false];
    if((int)$r['active']===3)return null;
    $now=new DateTimeImmutable('now',new DateTimeZone('Europe/Moscow'));
    $q=$p->prepare('INSERT INTO history_schet (date,time,id_schet,id_user,new_status,new_status_san,note) VALUES (?,?,?,0,6,?,?)');
    $q->execute([$now->format('Y-m-d'),$now->format('H:i:s'),$id,$r['status_san'],'Предварительная заявка Comfort Booking закрыта. Бронь в отеле не создавалась. Возврат денег выполняется отдельно.']);
    $q=$p->prepare('UPDATE reckoning SET status=6 WHERE id=? AND status=?');$q->execute([$id,$r['status']]);
    return ['status'=>6,'changed'=>true];
}
