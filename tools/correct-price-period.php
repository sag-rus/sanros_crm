<?php
// Correct the end of one reversed manual tariff; never infer a date or revive deleted rows.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
if ($argc !== 7 || !in_array($argv[1], ['--plan', '--apply'], true)
    || !ctype_digit($argv[2]) || !ctype_digit($argv[3])) {
    fwrite(STDERR, "Usage: --plan|--apply OBJECT PERIOD START OLD_END NEW_END\n");
    exit(2);
}
[, $mode, $object, $period, $start, $old, $end] = $argv;
define('_FOLDERSITE_', dirname(__DIR__));
require _FOLDERSITE_.'/config.php';
require _FOLDERSITE_.'/core/lib/Mysql.Class.php';
require _FOLDERSITE_.'/core/functions.php';
require _FOLDERSITE_.'/core/price.php';

try {
    if ($old >= $start || !validate_manager_price_period(['start'=>$start, 'end'=>$end])) {
        throw new RuntimeException('Invalid correction');
    }
    $db = connect_to_MySQL_directory();
    if (price_tonia_block_price_write($db, ['object'=>$object]) || $db->last_errno()) {
        throw new RuntimeException('Manual changes not allowed');
    }
    $row = $db->getRow('SELECT d.* FROM date_price d JOIN object o ON o.id=d.id_obj
        WHERE d.id=?i AND d.id_obj=?i AND d.active=0 AND o.check_places=0 AND o.bnovo=0', $period, $object);
    if (!$row || $row['start'] !== $start) throw new RuntimeException('Unexpected period');
    if ($row['end'] === $end) { echo "Already corrected: $period\n"; exit; }
    if ($row['end'] !== $old || (int)$row['synchronized'] !== 1) throw new RuntimeException('Period changed or unsynced');
    $overlap = $db->getOne('SELECT COUNT(*) FROM date_price
        WHERE id_obj=?i AND id<>?i AND active=0 AND start<=?s AND end>=?s', $object, $period, $end, $start);
    if ((string)$overlap !== '0') throw new RuntimeException('Could not rule out an overlap');
    echo "$mode: object $object, period $period, start $start, end $old -> $end\n";
    if ($mode === '--plan') exit;

    // MyISAM: save a private before-image and compare the old values in the UPDATE itself.
    umask(0077);
    $backup = '/var/tmp/crm-price-period-'.$period.'-'.bin2hex(random_bytes(6)).'.json';
    $json = json_encode(['before'=>$row, 'new_end'=>$end, 'at'=>gmdate('c')]);
    $file = fopen($backup, 'x');
    if (!$file || !$json || fwrite($file, $json) !== strlen($json) || !fclose($file)) {
        throw new RuntimeException('Backup failed');
    }
    echo "Backup: $backup\n";
    $ok = $db->query('UPDATE date_price d LEFT JOIN date_price other
        ON other.id_obj=d.id_obj AND other.id<>d.id AND other.active=0 AND other.start<=?s AND other.end>=?s
        SET d.end=?s, d.synchronized=0
        WHERE d.id=?i AND d.id_obj=?i AND d.active=0 AND d.start=?s AND d.end=?s
          AND d.synchronized=1 AND other.id IS NULL', $end, $start, $end, $period, $object, $start, $old);
    if (!$ok || $db->affectedRows() !== 1) throw new RuntimeException('Correction not applied; recheck source');
    echo "Updated: $period\n";
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage()."\n");
    exit(1);
}
