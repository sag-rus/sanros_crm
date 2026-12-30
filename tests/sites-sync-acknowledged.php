<?php

require __DIR__.'/../core/upload/sync-acknowledged.php';

function sync_bounds($db, $entity)
{
    $db->calls[] = $entity;
    return $db->ok;
}

$db = (object) ['calls' => [], 'ok' => false];
foreach (['sights', 'treatment_procedure', 'author', null] as $type) {
    $entity = $type === null ? null : ['type' => $type, 'id' => 7];
    $db->calls = [];
    foreach ([null, [], ['success'=>0], ['success'=>'0'], ['success'=>'error']] as $error) {
        if (sites_sync_acknowledged($db, $error, $entity) || $db->calls) {
            throw new LogicException('Failed response acknowledged or links posted');
        }
    }
    $db->ok = false;
    if (sites_sync_acknowledged($db, ['success'=>1], $entity) !== ($entity === null)) {
        throw new LogicException('Failure updating links ignored');
    }
    $db->ok = true;
    if (!sites_sync_acknowledged($db, ['success'=>'1'], $entity)
        || $db->calls !== ($entity === null ? [] : [$entity, $entity])) {
        throw new LogicException('Unexpected link dispatch');
    }
}
echo "PASS: failed records and failed link sets stay queued\n";
