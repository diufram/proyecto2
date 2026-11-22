<?php

namespace App\Providers;

use App\Session\SesionBaseDatosHandler;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        JsonResource::withoutWrapping();

        Session::extend('basedatos', function ($app) {
            return new SesionBaseDatosHandler(
                $app['db']->connection(config('session.connection')),
                config('session.table'),
                config('session.lifetime'),
                $app
            );
        });
    }
}
