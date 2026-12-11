<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class PersonnelController extends Controller
{
    // POST /api/personnel/login  -> connexion du comptable ou de l'administrateur
    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $data['email'])->first();

        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Email ou mot de passe incorrect.'], 401);
        }

        if (!in_array($user->role, ['comptable', 'administrateur'])) {
            return response()->json(['message' => 'Ce compte n’a pas accès à l’espace du personnel.'], 403);
        }

        // Si la colonne "actif" existe, un compte désactivé ne peut pas se connecter
        if (isset($user->actif) && !$user->actif) {
            return response()->json(['message' => 'Ce compte est désactivé.'], 403);
        }

        return response()->json([
            'token' => $user->createToken('personnel')->plainTextToken,
            'user'  => [
                'id'    => $user->id,
                'nom'   => $user->name,
                'email' => $user->email,
                'role'  => $user->role,
            ],
        ]);
    }

    // POST /api/personnel/logout  -> supprime le token courant
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnecté']);
    }
}