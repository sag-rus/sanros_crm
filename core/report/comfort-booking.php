<?php
require_once dirname(__DIR__).'/comfort-booking-objects.php';

// An absent CRM object alone does not establish that the request is from CB.
// Resolve old requests in batches. A marked request survives a site outage.
function cb_report_objects(array $rows, callable $lookup=null, &$failed=false, $all=false) {
    $requests=[];
    $failed=false;
    foreach ($rows as $row) {
        if ($all || $row['cb_request'] || ($row['local_object_id']===null && $row['id_obj']>0)) {
            $requests[$row['id']]=['id'=>$row['id'], 'id_obj'=>$row['id_obj']];
        }
    }
    $lookup=$lookup ?? 'cb_objects';
    $objects=$requests ? $lookup($requests,$failed) : [];
    foreach ($rows as $row) {
        if ($row['cb_request'] && !isset($objects[$row['id']])) {
            $objects[$row['id']]=['name'=>'Объект №'.(int)$row['id_obj'], 'hotelId'=>(int)$row['id_obj']];
        }
    }
    return $objects;
}

function report_plan_rows($connect,$manager,$start,$end,$detail,callable $lookup=null) {
    $rows=$connect->getAll("SELECT r.id, r.id_obj, r.sum, r.rest, r.active,
        DATE_FORMAT(r.date_z, '%d.%m.%Y') AS zaezd, r.date_z, region.man_reward_scheme,
        COALESCE(r.cb_submission_key,'')<>'' AS cb_request, o.id AS local_object_id, o.name AS object_name
        FROM reckoning r LEFT JOIN object o ON o.id=r.id_obj
        LEFT JOIN region ON region.id=o.id_reg
        WHERE r.id_user=?i AND r.status=5 AND r.date_z BETWEEN ?s AND ?s ORDER BY r.id",
        $manager,$start,$end);
    // The total needs no website names. Only unmarked missing objects need verification.
    $candidates=$detail ? $rows : array_filter($rows,function($row){
        return !$row['cb_request'] && $row['local_object_id']===null;
    });
    $objects=cb_report_objects($candidates,$lookup);
    $result=[];
    foreach ($rows as $row) {
        $cb=$objects[$row['id']] ?? null;
        if ($row['local_object_id']===null && !$row['cb_request'] && !$cb) continue;
        if ($detail && $cb) $row['object_name']=cb_object_html($cb);
        $result[]=$row;
    }
    return $result;
}

// Count by request date and arrival date independently. Keep missing objects
// at request granularity until their provenance is known.
function report_object_totals($connect,array $periods,callable $lookup=null) {
    $totals=[];
    $pending=[];
    $requests=[];
    foreach ($periods as $period=>$bounds) {
        foreach ([1=>'date',2=>'date_z'] as $key=>$column) {
            $rows=$connect->getAll("SELECT r.id_obj, o.id AS local_object_id, o.name,
                MIN(r.id) AS id, MAX(COALESCE(r.cb_submission_key,'')<>'') AS cb_request,
                SUM(r.sum) AS amount, COUNT(*) AS quantity
                FROM reckoning r LEFT JOIN object o ON o.id=r.id_obj
                WHERE r.".$column." BETWEEN ?s AND ?s AND r.active!=3 AND r.status<=5 AND r.id_obj>0
                GROUP BY r.id_obj,o.id,o.name,CASE WHEN o.id IS NULL THEN r.id ELSE 0 END",
                $bounds[0],$bounds[1]);
            foreach ($rows as $row) {
                $id=$row['id_obj'];
                if ($row['local_object_id']===null) {
                    $requests[$row['id']]=$row;
                    $pending[]=[$period,$key,$row];
                    continue;
                }
                $totals[$id]['name']=$row['name'];
                $totals[$id][$period][$key]=[$row['amount'],$row['quantity']];
            }
        }
    }
    $objects=cb_report_objects($requests,$lookup);
    foreach ($pending as list($period,$key,$row)) {
        $cb=$objects[$row['id']] ?? null;
        if (!$cb) continue;
        $id=$row['id_obj'];
        $totals[$id]['name']=$cb['name'];
        $totals[$id]['cb']=$cb;
        list($sum,$num)=$totals[$id][$period][$key] ?? [0,0];
        $totals[$id][$period][$key]=[$sum+$row['amount'],$num+$row['quantity']];
    }
    uasort($totals,function($a,$b){return strnatcasecmp($a['name'],$b['name']);});
    return $totals;
}
