<?php

// Leave the record in the queue unless the API accepted both it and its links.
function sites_sync_acknowledged($connect, $response, $entity = null)
{
    if (!is_array($response) || !in_array($response['success'] ?? null, [1, '1', true], true)) {
        return false;
    }
    return $entity === null || sync_bounds($connect, $entity);
}
