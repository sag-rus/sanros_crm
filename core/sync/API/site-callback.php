<?php

// Only the public "order a call" form. No bookings, payments or notifications here.
function site_order_callback($connect, $data)
{
    $failure = ['success' => 0];
    if (!is_array($data)) {
        return $failure;
    }
    foreach (['name', 'telephone', 'website', 'question', 'page', 'source', 'callback_time'] as $key) {
        if (isset($data[$key]) && !is_string($data[$key])) {
            return $failure;
        }
    }

    $name = trim(strip_tags($data['name'] ?? ''));
    $phone = $data['telephone'] ?? '';
    $site = trim(strip_tags($data['website'] ?? ''));
    if ($name === '' || !preg_match('/^[0-9]{11}$/D', $phone) || $site === '') {
        return $failure;
    }

    $when = !empty($data['callback_time']) ? strtotime($data['callback_time']) : false;
    $fields = [
        'website' => $site,
        'turist' => $name,
        'telephone' => $phone,
        'question' => strip_tags($data['question'] ?? ''),
        'address' => '',
        'type' => 'site',
        'source' => select_index_source($data['source'] ?? ''),
        'href' => strip_tags($data['page'] ?? '/'),
        'chat_id' => 0,
        'user_remote_id' => 0,
        'form_id' => 0,
    ];
    if ($when !== false) {
        $fields['callback_time'] = $when;
    }
    try {
        if (!$connect->query('INSERT INTO order_call_back SET ?u', $fields)) {
            return $failure;
        }
        $id = (int) $connect->insertId();
        return $id > 0 ? ['success' => 1, 'id' => $id] : $failure;
    } catch (Throwable $e) {
        return $failure;
    }
}
