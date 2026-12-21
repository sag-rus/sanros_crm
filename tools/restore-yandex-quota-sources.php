<?php

// Only parse CRM intake records that contain an explicit handler-assigned ID.
function quotaDirectLogRecords($stream)
{
    $records = [];
    $fields = null;
    $inData = false;
    while (($line = fgets($stream)) !== false) {
        $line = rtrim($line, "\r\n");
        if (preg_match('/^ID=([1-9][0-9]*) bnovo_in_sql=[01](Array)?$/D', $line, $match)) {
            $id = (int)$match[1];
            if ($fields && ($fields['func'] ?? '') === 'booking_object') {
                if (array_key_exists($id, $records) && $records[$id] !== $fields) {
                    $records[$id] = false; // Conflicting records for the same ID.
                } else {
                    $records[$id] = $fields;
                }
            }
            $fields = empty($match[2]) ? null : [];
            $inData = false;
        } elseif ($line === 'Array') {
            $fields = [];
            $inData = false;
        } elseif ($fields !== null && $line === '    [data] => Array') {
            $inData = true;
        } elseif ($inData && ($line === '        )' || $line === ')')) {
            $inData = false;
        } elseif ($inData && preg_match('/^ {12}\[(func|source|site|id_obj|tel)\] => (.*)$/D', $line, $field)) {
            if (array_key_exists($field[1], $fields)) {
                $fields = null;
                $inData = false;
            } else {
                $fields[$field[1]] = trim($field[2]);
            }
        }
    }
    return array_filter($records, function ($fields) {
        return is_array($fields) && ($fields['source'] ?? '') === 'yandex-direct';
    });
}

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') !== __FILE__) return;
if (PHP_SAPI !== 'cli') { http_response_code(404); exit(1); }
$mode = $argv[1] ?? '--plan';
$idList = $argv[2] ?? '';
if (($mode !== '--plan' && $mode !== '--apply') || ($mode === '--apply' && !preg_match('/^[1-9][0-9]*(,[1-9][0-9]*)*$/D', $idList))) {
    fwrite(STDERR, "Use --plan or --apply ID[,ID...]\n");
    exit(2);
}
$directory = dirname(__DIR__);
$log = fopen($directory.'/kostyl_booking.txt', 'rb');
if (!$log) exit(3);
$records = quotaDirectLogRecords($log);
fclose($log);
require_once $directory.'/config.php';
require_once $directory.'/core/lib/Mysql.Class.php';
require_once $directory.'/core/functions.php';
$db = connect_to_MySQL();
$direct = (int)select_index_source('yandex-direct');
if ($direct !== 2) throw new RuntimeException('Unexpected Yandex source mapping');

$plan = [];
$sites = ['санатории-россии.рф', 'xn----7sba6aaba8akdsdekah.xn--p1ai', 'san-ros.rf'];
$where = "r.id=?i AND r.id_obj=?i AND r.website=?s AND r.form_booking='quota' AND r.source=19
    AND EXISTS (SELECT 1 FROM klient k WHERE k.id=r.turist AND k.telephone=?s)";
foreach ($records as $id => $fields) {
    if (!in_array($fields['site'] ?? '', $sites, true) ||
        !preg_match('/^[1-9][0-9]*$/D', $fields['id_obj'] ?? '')) continue;
    $tel = clear_telephone($fields['tel'] ?? '');
    if (!preg_match('/^[0-9]{11}$/D', $tel)) continue;
    $args = [$id, (int)$fields['id_obj'], $fields['site'], $tel];
    if ($db->getOne("SELECT r.id FROM reckoning r WHERE ".$where, ...$args)) $plan[$id] = $args;
}
$ids = array_keys($plan);
sort($ids, SORT_NUMERIC);
if ($mode === '--plan') {
    echo json_encode(['logged_yandex_ids'=>count($records), 'eligible_ids'=>$ids, 'changed'=>0]), PHP_EOL;
    exit;
}

$requested = array_values(array_unique(array_map('intval', explode(',', $idList))));
if (array_diff($requested, $ids)) throw new RuntimeException('Approved IDs no longer match current evidence; run --plan again');
$transactional = strcasecmp((string)$db->getOne("SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='reckoning'"), 'InnoDB') === 0;
if (!$transactional && count($requested) !== 1) {
    throw new RuntimeException('For a non-transactional table, approve exactly one ID per run');
}
// On legacy installations apply a single conditional UPDATE, never a partial batch.
if ($transactional) $db->query("START TRANSACTION");
try {
    foreach ($requested as $id) {
        $db->query("UPDATE reckoning r SET r.source=?i WHERE ".$where, $direct, ...$plan[$id]);
        if ($db->affectedRows() !== 1) throw new RuntimeException('An approved application changed during backfill: '.$id);
    }
    if ($transactional) $db->query("COMMIT");
} catch (Throwable $err) {
    if ($transactional) $db->query("ROLLBACK");
    throw $err;
}
echo json_encode(['restored_ids'=>$requested, 'from_source'=>19, 'to_source'=>$direct]), PHP_EOL;
