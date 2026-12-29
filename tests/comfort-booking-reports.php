<?php
require_once __DIR__.'/../core/report/comfort-booking.php';
require_once __DIR__.'/../core/report/general.php';
require_once __DIR__.'/../core/report/report.php';

function reportCheck($ok,$msg){if (!$ok) throw new RuntimeException($msg);}
class ReportFixture {
    public $db;
    function __construct(){
        $db=$this->db=new PDO('sqlite::memory:',null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
        $db->sqliteCreateFunction('DATE_FORMAT',function($value,$format){return date('d.m.Y',strtotime($value));});
        $db->exec("CREATE TABLE region(id INTEGER,man_reward_scheme INTEGER);
            INSERT INTO region VALUES(1,1);
            CREATE TABLE object(id INTEGER,name TEXT,id_reg INTEGER);
            INSERT INTO object VALUES(5,'Обычный',1);
            CREATE TABLE reckoning(id INTEGER PRIMARY KEY,id_obj INTEGER,id_user INTEGER,cb_submission_key TEXT,
                date TEXT,date_z TEXT,status INTEGER,active INTEGER,sum REAL,rest TEXT DEFAULT '',turist INTEGER,agency INTEGER);
            INSERT INTO reckoning(id,id_obj,id_user,cb_submission_key,date,date_z,status,active,sum) VALUES
            (1,5,7,NULL,'2026-12-10','2026-12-15',5,0,500),
            (2,11,7,'test-a','2026-12-10','2026-12-15',5,0,750),
            (3,11,7,'test-b','2026-12-10','2027-01-15',1,0,250),
            (4,12,7,NULL,'2026-11-10','2026-12-15',5,0,400),
            (5,13,7,NULL,'2026-12-10','2026-12-15',5,0,900),
            (6,11,7,'deleted','2026-12-10','2026-12-15',6,3,200),
            (7,11,7,'previous','2025-12-10','2025-12-15',5,0,300),
            (8,11,8,'other','2026-11-10','2026-12-15',5,0,100),
            (9,0,7,NULL,'2026-12-10','2026-12-15',5,0,900)");
    }
    function getAll($sql,...$params){
        $q=$this->db->prepare(preg_replace('/\\?[si]/','?',$sql));
        foreach($params as $i=>$arg)$q->bindValue($i+1,$arg,is_int($arg) ? PDO::PARAM_INT : PDO::PARAM_STR);
        $q->execute();
        return $q->fetchAll(PDO::FETCH_ASSOC);
    }
}
$db=new ReportFixture;
$lookup=function($requests){
    $result=[];
    foreach ($requests as $row) {
        reportCheck(in_array($row['id_obj'],[11,12,13]),'skip local and zero IDs');
        if($row['id_obj']!=13)$result[$row['id']]=['name'=>'Отель <тест>'];
    }
    return $result;
};
$offline=function($requests,&$failed){$failed=true;return [];};
$periods=['current'=>['2026-12-01','2026-12-31'],'previous'=>['2025-12-01','2025-12-31']];
$totals=report_object_totals($db,$periods,$lookup);
reportCheck(count($totals)===3 && $totals[5]['current'][1][0]==500,'local preserved, no unrelated orphans');
reportCheck($totals[11]['current'][1][0]==1000 && $totals[11]['current'][1][1]==2,'two requests at one hotel');
reportCheck($totals[11]['current'][2][0]==850 && $totals[12]['current'][2][0]==400,'arrival and request dates independent');
reportCheck($totals[11]['previous'][1][0]==300 && !isset($totals[12]['current'][1]),'comparison period isolated');
$totals=report_object_totals($db,$periods,$offline);
reportCheck($totals[11]['current'][1][0]==1000 && !isset($totals[12]),'offline fallback requires local evidence');
foreach([true,false] as $detail){
    $rows=report_plan_rows($db,7,'2026-12-01','2026-12-31',$detail,$lookup);
    reportCheck(array_map('intval',array_column($rows,'id'))===[1,2,4],'same plan scope and manager');
    reportCheck($rows[0]['man_reward_scheme']==1 && $rows[1]['man_reward_scheme']===null,'no invented regional bonus');
    if($detail)reportCheck(strpos($rows[1]['object_name'],'&lt;тест&gt;')!==false,'escape site name');
    $rows=report_plan_rows($db,7,'2026-12-01','2026-12-31',$detail,$offline);
    reportCheck(array_map('intval',array_column($rows,'id'))===[1,2],'offline plan retains marked request');
}
$objects=cb_report_objects([['id'=>2,'cb_request'=>1,'id_obj'=>11],['id'=>1,'cb_request'=>0,'id_obj'=>5]],$offline,$failed,true);
reportCheck($failed && $objects[2]['name']==='Объект №11' && !isset($objects[1]),'general report retains marked CB on lookup failure');
echo "CRM Comfort Booking report checks passed\n";
