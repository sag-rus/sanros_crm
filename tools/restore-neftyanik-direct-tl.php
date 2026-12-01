<?php
// Only the explicitly authorised object. Run AFTER the site recovery.
if(PHP_SAPI!=='cli')exit(1);
$mode=$argv[1]??'plan';if(!in_array($mode,['plan','--apply'],true))throw new RuntimeException('Use plan or --apply');
require dirname(__DIR__).'/core/comfort-booking-moderation.php';
$data=cbm_request(['action'=>'replacements']);
if(!isset($data['ids'])||!is_array($data['ids']))throw new RuntimeException('Cannot verify site replacement journal');
foreach($data['ids'] as $row)if((int)$row['id']===1565)throw new RuntimeException('Restore the website first');
require_once dirname(__DIR__).'/config.php';$c=new JConfig;
$p=new PDO('mysql:host='.$c->host.';dbname='.$c->db.';charset=utf8',$c->user,$c->password,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
$p->beginTransaction();try{
    $row=$p->query('SELECT * FROM object WHERE id=1565 FOR UPDATE')->fetch(PDO::FETCH_ASSOC);
    if(!$row||$row['name']!=='Нефтяник'||(int)$row['check_places']!==1||!in_array((int)$row['active'],[0,1],true))throw new RuntimeException('Object identity or integration changed');
    $backup=null;
    if($mode==='--apply' && (int)$row['active']===1){
        umask(0077);$backup='/var/tmp/neftyanik-crm-recovery-'.gmdate('YmdHis').'-'.bin2hex(random_bytes(4)).'.json';
        $json=json_encode($row,JSON_UNESCAPED_UNICODE);
        if($json===false)throw new RuntimeException('Cannot encode backup');
        if(file_put_contents($backup,$json,LOCK_EX)!==strlen($json)||file_get_contents($backup)!==$json)throw new RuntimeException('Cannot verify backup');
        $p->exec('UPDATE object SET active=0,synchronized=0 WHERE id=1565 AND active=1 AND check_places=1');
        $p->commit();
    }else $p->rollBack();
    echo json_encode(['id'=>1565,'mode'=>$mode,'previousActive'=>(int)$row['active'],'backup'=>$backup],JSON_UNESCAPED_UNICODE).PHP_EOL;
}catch(Throwable $e){if($p->inTransaction())$p->rollBack();throw $e;}
