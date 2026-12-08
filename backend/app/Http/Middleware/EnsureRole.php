<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        $user?->loadMissing('role');

        if (! $user || ! in_array($user->role?->name, $roles, true)) {
            return response()->json(['message' => "Vous n'avez pas l'autorisation d'effectuer cette action."], 403);
        }

        return $next($request);
    }
}
