<?php

namespace App\Session;

use Illuminate\Contracts\Auth\Guard;
use Illuminate\Session\DatabaseSessionHandler;
use Illuminate\Support\Carbon;

class SesionBaseDatosHandler extends DatabaseSessionHandler
{
    public function read($sessionId): string|false
    {
        $session = (object) $this->getQuery()->find($sessionId);

        if ($this->expired($session)) {
            $this->exists = true;

            return '';
        }

        if (isset($session->datos)) {
            $this->exists = true;

            return base64_decode($session->datos);
        }

        return '';
    }

    protected function expired($session)
    {
        return isset($session->ultima_actividad)
            && $session->ultima_actividad < Carbon::now()->subMinutes($this->minutes)->getTimestamp();
    }

    protected function getDefaultPayload($data)
    {
        $payload = [
            'datos' => base64_encode($data),
            'ultima_actividad' => $this->currentTime(),
        ];

        if (! $this->container) {
            return $payload;
        }

        return tap($payload, function (&$payload) {
            $this->addUserInformation($payload);
        });
    }

    protected function addUserInformation(&$payload)
    {
        if ($this->container->bound(Guard::class)) {
            $payload['usuario_ci'] = $this->userId();
        }

        return $this;
    }

    public function gc($lifetime): int
    {
        return $this->getQuery()
            ->where('ultima_actividad', '<=', $this->currentTime() - $lifetime)
            ->delete();
    }
}
