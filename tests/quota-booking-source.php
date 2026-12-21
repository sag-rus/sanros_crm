<?php

$booking = file_get_contents(__DIR__.'/../kostyl_booking.php');
$report = file_get_contents(__DIR__.'/../core/report/general.php');
if (!preg_match("~\"(UPDATE reckoning SET `form_booking`='quota'[^\"]+)\"~", $booking, $update)
    || !preg_match('/" (source = \$stat) "/', $report, $filter)) {
    throw new RuntimeException('Quota update or application report source filter not found.');
}

$db = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$db->exec("CREATE TABLE reckoning (id INTEGER PRIMARY KEY, source INTEGER, form_booking TEXT)");
$db->exec("INSERT INTO reckoning VALUES (1, 2, 'module'), (2, 1, 'module'), (3, 3, 'module')");
$saveQuota = $db->prepare(str_replace('?i', '?', $update[1]));
foreach ([1, 2, 3] as $id) {
    $saveQuota->execute([$id]);
}

$all = $db->query("SELECT id, source FROM reckoning WHERE form_booking='quota' ORDER BY id")->fetchAll(PDO::FETCH_KEY_PAIR);
$yandex = $db->query('SELECT id FROM reckoning WHERE '.str_replace('$stat', '2', $filter[1]))->fetchAll(PDO::FETCH_COLUMN);
if (array_map('intval', $all) !== [1 => 2, 2 => 1, 3 => 3] || array_map('intval', $yandex) !== [1]) {
    throw new RuntimeException('Quota update changed attribution or the Yandex filter returned the wrong rows.');
}

echo "PASS: quota keeps the original source and the Yandex report selects the tagged application only\n";
