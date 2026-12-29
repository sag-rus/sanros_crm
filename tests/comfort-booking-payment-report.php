<?php
// Execute the actual report query against an isolated ledger. No live website or database.
require __DIR__.'/../core/report/report.php';
function payCheck($ok,$msg){if(!$ok)throw new RuntimeException($msg);}
class PaymentReportDb {
    public $db;
    function __construct(){
        $p=$this->db=new PDO('sqlite::memory:');
        $p->setAttribute(PDO::ATTR_ERRMODE,PDO::ERRMODE_EXCEPTION);
        $p->sqliteCreateFunction('DATE_FORMAT',function($value,$format){return date('d.m.Y',strtotime($value));});
        $p->exec("CREATE TABLE office(id INT,name TEXT); INSERT INTO office VALUES(1,'Офис');
            CREATE TABLE users(id INT,office INT,name TEXT); INSERT INTO users VALUES(7,1,'Менеджер'),(8,1,'Другой');
            CREATE TABLE object(id INT,name TEXT,reward REAL); INSERT INTO object VALUES(11,'Обычный',8);
            CREATE TABLE commission(id INT,value REAL);
            CREATE TABLE position_reck(schet INT,reward REAL); INSERT INTO position_reck VALUES(21,12),(21,0),(22,8);
            CREATE TABLE reckoning(id INT,id_obj INT,id_user INT,cb_submission_key TEXT,sum REAL,rest TEXT,agency INT,turist INT,
                date_z TEXT DEFAULT '2027-01-03',status INT,status_san INT,id_dis INT,id_com INT);
            INSERT INTO reckoning(id,id_obj,id_user,cb_submission_key,sum,rest,agency,turist) VALUES
                (21,1100000001,7,'site-key',1000,'1',0,1),(22,11,8,NULL,500,'1',0,1),(23,33,8,NULL,100,'1',0,1);
            CREATE TABLE payment(id INT,schet INT,sum REAL,type INT,pay_method INT,status INT DEFAULT 2,date TEXT DEFAULT '2026-12-28',
                processed INT, pay_number TEXT,class TEXT DEFAULT 'schet',bank_com REAL DEFAULT 0);
            INSERT INTO payment(id,schet,sum,type,pay_method,status) VALUES
                (1,21,250,1,1,2),(2,21,750,2,7,2),(3,21,100,5,1,2),(4,22,500,2,1,2),(5,23,100,2,1,2),(6,21,300,2,7,0);
            UPDATE payment SET bank_com=0.70,processed=".strtotime('2026-12-28 15:00:00')." WHERE id=2;");
    }
    function getAll($sql){return $this->db->query($sql)->fetchAll(PDO::FETCH_ASSOC);}
    function getRow($sql,$id){return ['surname'=>'Гость','name'=>'Тест','otch'=>''];}
    function getOne($sql,$id){return strpos($sql,'office')!==false ? 1 : 'Менеджер';}
}
function paymentSample($db,$options=[],$offline=false){
    $_POST=$options+['date_opl'=>'2026-12-27','date_opl2'=>'2026-12-29','year_opl'=>2026,'month_opl'=>12,
        'period_selector'=>'dates','type_opl'=>'','method_opl'=>'','type_pay'=>'1-3','show_holdings'=>0,'card_payment_types'=>0];
    $html=filter_payment($db,function($requests)use($offline){
        payCheck(count($requests)===count(array_unique(array_column($requests,'id'))),'one lookup per request');
        return $offline ? [] : [21=>['name'=>'Отель <Тест>']];
    });
    return preg_replace('/\s+/u',' ',$html);
}
$db=new PaymentReportDb;
$html=paymentSample($db);
payCheck(substr_count($html,'Отель &lt;Тест&gt;')===3 && substr_count($html,'Обычный')===1,'all CB payments plus ordinary object');
payCheck(substr_count($html,'Всего платежей 4 на сумму 1 600,00')===2,'office and overall totals, no orphans or cancelled payments');
payCheck(strpos($html,'Альфа (СБП)')!==false && strpos($html,'Возврат')!==false,'payment method and refund');
payCheck(strpos($html,'save_file_1C_sync&id=22"')!==false,'1C still receives only the original local object');
$opts=['manager_id'=>7,'method_opl'=>7,'type_pay'=>'1'];
$html=paymentSample($db,$opts);
payCheck(substr_count($html,'Всего платежей 1 на сумму 750,00')===2 && strpos($html,'Обычный')===false,'manager and method filter');
payCheck(strpos($html,'вознаграждение по офису на сумму 84,75')!==false && strpos($html,'вознаграждение на сумму 84,75')!==false,'single reward minus bank fee');
$html=paymentSample($db,[],true);
payCheck(substr_count($html,'Объект №1100000001')===3 && strpos($html,'Всего платежей 4 на сумму 1 600,00')!==false,'missing catalogue never drops marked payments');
payCheck(strpos(paymentSample($db,['manager_id'=>7,'type_pay'=>'3']),'Всего платежей 1 на сумму 100,00')!==false,'refund filter');
payCheck(strpos(paymentSample($db,['date_opl'=>'2026-12-29']),'Ничего не найдено')!==false,'date filter');
echo "Payment report checks passed\n";
