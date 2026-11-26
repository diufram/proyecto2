<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

function stripSubdirectoryPrefix(): void
{
    $scriptName = $_SERVER['SCRIPT_NAME'] ?? '';
    $isNestedFrontController = preg_match('#^(.*?)(?:/backend)?/public/index\.php$#', $scriptName, $matches);

    if (! $isNestedFrontController || $matches[1] === '') {
        return;
    }

    $prefix = $matches[1];
    $uri = $_SERVER['REQUEST_URI'] ?? '';

    if (str_starts_with($uri, $prefix.'/') || $uri === $prefix) {
        $_SERVER['REQUEST_URI'] = substr($uri, strlen($prefix)) ?: '/';
    }
}

stripSubdirectoryPrefix();

// Determine if the application is in maintenance mode...
if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Composer autoloader...
require __DIR__.'/../vendor/autoload.php';

// Bootstrap Laravel and handle the request...
/** @var Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';

$app->handleRequest(Request::capture());
