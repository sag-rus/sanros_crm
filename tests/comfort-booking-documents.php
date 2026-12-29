<?php
require __DIR__.'/../core/comfort-booking-documents.php';
require __DIR__.'/../core/document/comfort_booking_voucher.php';
function docCheck($ok,$message) {if(!$ok)throw new RuntimeException($message);}
$person=['firstName'=>'Имя','lastName'=>'Тестовый','middleName'=>'Заказчик','phone'=>'+70000000000'];
$guest=['firstName'=>'Ребёнок','lastName'=>'Тестовый'];
$data=['booking'=>['number'=>'fixture','arrivalDate'=>'2026-12-15','departureDate'=>'2026-12-17','arrivalTime'=>'14:00','departureTime'=>'12:00','currencyCode'=>'RUB','customer'=>$person,'paymentInfo'=>['prepayment'=>['value'=>'0.00']],'paymentMethodComment'=>'Оплата при заезде','roomStays'=>[['adults'=>1,'children'=>1,'total'=>['amountAfterTaxes'=>'1600.00'],'guests'=>[$person,$guest]]]],'selection'=>['room'=>'Номер <test>','rate'=>'Основной'],'hotel'=>['name'=>'Тестовый отель'],'externalNumber'=>'TL-fixture',
'documents'=>['customer'=>['birthDate'=>'1980-01-02','passport'=>'0000 000000','passportIssuedBy'=>'Тестовый орган','passportIssueDate'=>'2020-02-03','birthCertificate'=>'FORBIDDEN-CUSTOMER-CERT'],
'guests'=>[['birthDate'=>'1980-01-02','passport'=>'1111 111111','passportIssuedBy'=>'Орган <test>','passportIssueDate'=>'2020-02-03'],['birthDate'=>'2019-01-02','birthCertificate'=>'I-ТЕСТ №000000']]]];
$data['crmPaymentSummary']=['received'=>'600.00','refunded'=>'0.00','remaining'=>'1000.00','overpaid'=>'0.00'];
$data['hotel']=['typeName'=>'Гостевой дом','name'=>'Пример & море','address'=>'г. Сочи, ул. Морская, д. 5'];
docCheck(cb_doc_hotel_html($data)==='Гостевой дом Пример &amp; море<br />Адрес: г. Сочи, ул. Морская, д. 5','contract and invoice hotel');
docCheck(cb_doc_hotel_html(['hotel'=>['name'=>'ОТЕЛЬ Пример','typeName'=>'Отель']])==='ОТЕЛЬ Пример','no duplicate type or blank address');
docCheck(cb_doc_hotel_html(['hotel'=>['name'=>'Пример']])==='Пример','legacy response');
docCheck(cb_doc_room_note('')==='' && cb_doc_room_note('Тариф + питание & SPA')==='Тариф + питание &amp; SPA','custom and cleared note');
foreach(['contract','old_contract','schet'] as $form){
    $source=file_get_contents(__DIR__.'/../core/document/'.$form.'.php');
    docCheck(strpos($source,'cb_doc_hotel_html($cbDocument)')!==false && strpos($source,'cb_doc_room_note($note)')!==false,'hotel and note in '.$form);
}
$html=cb_voucher_html(999,$data,['Компания'=>'Тест']);
docCheck(strpos($html,'Терентьева О.Б.')!==false && strpos($html,'<img')===false,'manual signature with stamp switched off');
$signed=cb_voucher_html(999,$data,['Компания'=>'Тест'],true);
docCheck(substr_count($signed,'images/pechat/pechat1new.jpg?v=2')===1 && strpos($signed,'Генеральный директор')!==false,'same signature image as the contract');
docCheck(strpos($signed,'Терентьева О.Б.')>strpos($signed,'Заказчик:') && strpos($signed,'Терентьева О.Б.')<strpos($signed,'</nobreak>'),'signer at end with stamp');
$print=cb_voucher_html(999,$data,['Компания'=>'Тест'],true,true);
docCheck(strpos($print,dirname(__DIR__).'/images/pechat/pechat1new.jpg"')!==false && strpos($print,'?v=2')===false,'local image path for PDF and email');
docCheck(strpos($html,'Осталось получить от клиента')!==false&&strpos($html,'1000.00 RUB')!==false&&strpos($html,'Оплата при заезде')===false,'voucher uses live customer payment balance');
foreach(['ВАУЧЕР','Гостевой дом Пример &amp; море','г. Сочи, ул. Морская, д. 5','TL-fixture','15.12.2026','17.12.2026','02.01.1980','03.02.2020','I-ТЕСТ №000000','Тестовый орган','1111 111111','0000 000000'] as $text)docCheck(strpos($html,$text)!==false,'Missing '.$text);
docCheck(strpos($html,'<test>')===false&&strpos($html,'&lt;test&gt;')!==false,'HTML escaping');
docCheck(strpos($html,'FORBIDDEN-CUSTOMER-CERT')===false,'no certificate for customer');
$payer=cb_doc_payer($data,['type'=>1,'passport'=>'STALE','name'=>'OLD']);docCheck($payer['passport']==='0000 000000'&&$payer['name']==='Тестовый Имя Заказчик','website customer overrides stale payer in memory');
$legal=['type'=>2,'name'=>'Company'];docCheck(cb_doc_payer($data,$legal)===$legal,'legal payer retained');
foreach(['contract.php','old_contract.php'] as $file){$code=file_get_contents(__DIR__.'/../core/document/'.$file);docCheck(strpos($code,'cb_doc_guest_rows($cbDocument)')!==false&&strpos($code,'cb_doc_customer($cbDocument)')!==false,'both contracts use local data');}
foreach(['core/document/obmen.php','core/status.php'] as $file)docCheck(strpos(file_get_contents(__DIR__.'/../'.$file),'cbr_document_guard($connect,$id,$cbDocument,true)')!==false,'voucher guarded on dialog and download');
if (($argv[1]??'')==='--pdf') {
    require __DIR__.'/../core/lib/html2PDF/html2pdf.class.php';
    $pdf=new HTML2PDF('P','A4','en',array(0,0,0,0),'UTF-8');$pdf->setDefaultFont('dejavusans');$pdf->WriteHTML($html);$bytes=$pdf->Output('fixture.pdf','S');
    docCheck(substr($bytes,0,5)==='%PDF-','PDF generated');
    file_put_contents(sys_get_temp_dir().'/cb-document-fixture.pdf',$bytes);
    $data['booking']['roomStays'][0]['guests']=array_fill(0,10,$person);
    $data['documents']['guests']=array_fill(0,10,['birthDate'=>'1980-01-02','passport'=>'0000 000000','passportIssuedBy'=>str_repeat('Тестовый орган выдачи ',20),'passportIssueDate'=>'2020-02-03']);
    $long=cb_voucher_html(999,$data,['Компания'=>'Тест','Телефон'=>'+70000000000','E-mail'=>'test@example.test','Сайт'=>'example.test']);
    $pdf=new HTML2PDF('P','A4','en',array(0,0,0,0),'UTF-8');$pdf->setDefaultFont('dejavusans');$pdf->WriteHTML($long);
    file_put_contents(sys_get_temp_dir().'/cb-document-long-fixture.pdf',$pdf->Output('fixture.pdf','S'));
    echo 'PDF fixture: '.strlen($bytes)." bytes\n";
}
echo "CRM document rendering checks passed\n";
