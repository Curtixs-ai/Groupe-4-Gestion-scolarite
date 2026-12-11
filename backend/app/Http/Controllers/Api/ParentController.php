<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Enfant;
use App\Models\Inscription;
use App\Models\Tuteur;
use App\Services\NotificationService;
use App\Services\SoldeService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class ParentController extends Controller
{
    private const CODE_TTL_MINUTES = 5;

    public function register(Request $request)
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:120'],
            'prenom' => ['required', 'string', 'max:120'],
            'telephone' => ['required', 'string', 'regex:/^[0-9]{8,10}$/', 'unique:tuteurs,telephone'],
            'email' => ['nullable', 'email', 'max:190', 'unique:tuteurs,email'],
            'password' => ['required', 'string', 'min:6', 'max:100'],
        ]);

        $tuteur = Tuteur::create([
            'nom' => trim($data['nom']),
            'prenom' => trim($data['prenom']),
            'telephone' => $data['telephone'],
            'email' => $data['email'] ?? null,
            'password' => null,
            'actif' => true,
        ]);

        $tuteur->forceFill([
            'password' => Hash::make($data['password']),
            'telephone_verifie_le' => now(),
        ])->save();

        return $this->reponseConnexion($tuteur, 'Compte créé. Bienvenue.')
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function verifyPhone(Request $request)
    {
        $data = $request->validate([
            'telephone' => ['required', 'string', 'regex:/^[0-9]{8,10}$/'],
            'code_confirmation' => ['required', 'digits:6'],
        ]);

        $tuteur = Tuteur::where('telephone', $data['telephone'])->first();
        if ($tuteur && !$tuteur->actif) {
            return response()->json(['message' => 'Ce compte parent est désactivé.'], Response::HTTP_FORBIDDEN);
        }
        $limite = 'parent-otp-verification:'.$request->ip().':'.$data['telephone'];
        if (RateLimiter::tooManyAttempts($limite, 5)) {
            return response()->json(['message' => 'Trop de codes incorrects. Réessayez dans '.RateLimiter::availableIn($limite).' secondes.'], Response::HTTP_TOO_MANY_REQUESTS);
        }
        if (!$tuteur || !$this->verifierCode($data['telephone'], $data['code_confirmation'], 'verification')) {
            RateLimiter::hit($limite, 60);
            throw ValidationException::withMessages(['code_confirmation' => ['Code incorrect ou expiré.']]);
        }
        RateLimiter::clear($limite);

        $tuteur->forceFill(['telephone_verifie_le' => now()])->save();
        return $this->reponseConnexion($tuteur, 'Numéro confirmé. Bienvenue.');
    }

    public function sendLoginCode(Request $request)
    {
        $data = $request->validate([
            'telephone' => ['required', 'string', 'regex:/^[0-9]{8,10}$/'],
        ]);

        $key = 'parent-code:'.$request->ip().':'.$data['telephone'];
        if (RateLimiter::tooManyAttempts($key, 5)) {
            return response()->json([
                'message' => 'Trop de demandes. Réessayez dans '.RateLimiter::availableIn($key).' secondes.',
            ], Response::HTTP_TOO_MANY_REQUESTS);
        }

        $tuteur = Tuteur::where('telephone', $data['telephone'])->first();
        if (!$tuteur || !$tuteur->telephone_verifie_le) {
            throw ValidationException::withMessages(['telephone' => ['Aucun compte parent vérifié ne correspond à ce numéro.']]);
        }
        if (!$tuteur->actif) {
            return response()->json(['message' => 'Ce compte parent est désactivé.'], Response::HTTP_FORBIDDEN);
        }

        RateLimiter::hit($key, 60);
        $code = $this->genererCode($tuteur->telephone, 'connexion');

        return response()->json([
            'message' => 'Un code de confirmation a été généré. Il est valable 5 minutes.',
            'code_confirmation' => $code,
        ]);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'telephone' => ['required', 'string', 'regex:/^[0-9]{8,10}$/'],
            'password' => ['required', 'string'],
        ]);

        $limite = 'parent-login:'.$request->ip().':'.$data['telephone'];
        if (RateLimiter::tooManyAttempts($limite, 5)) {
            return response()->json(['message' => 'Trop de tentatives. Réessayez dans '.RateLimiter::availableIn($limite).' secondes.'], Response::HTTP_TOO_MANY_REQUESTS);
        }

        $tuteur = Tuteur::where('telephone', $data['telephone'])->first();
        if (!$tuteur || !$tuteur->password || !Hash::check($data['password'], $tuteur->password)) {
            RateLimiter::hit($limite, 60);
            throw ValidationException::withMessages(['password' => ['Numéro ou mot de passe incorrect.']]);
        }
        RateLimiter::clear($limite);

        if (!$tuteur->actif) {
            return response()->json(['message' => 'Ce compte parent est désactivé.'], Response::HTTP_FORBIDDEN);
        }

        return $this->reponseConnexion($tuteur, 'Connexion réussie.');
    }

    public function logout(Request $request)
    {
        $user = $request->user();
        if (method_exists($user, 'currentAccessToken')) {
            $token = $user->currentAccessToken();
            if ($token) $token->delete();
        }
        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    public function classes()
    {
        return response()->json(DB::table('classes')
            ->join('cycles', 'cycles.id', '=', 'classes.cycle_id')
            ->select('classes.id', 'classes.libelle', 'classes.cycle_id', 'cycles.libelle as cycle')
            ->orderBy('cycles.id')->orderBy('classes.id')->get());
    }

    public function index(Request $request)
    {
        $tuteur = $this->authenticatedParent($request);
        $enfants = $tuteur->enfants()
            ->with(['inscriptions' => fn ($query) => $query->with('classe')->orderByDesc('created_at')])
            ->orderBy('nom')->orderBy('prenom')->get();

        return response()->json($enfants->map(fn (Enfant $enfant) => $this->enfantPayload($enfant)));
    }

    public function store(Request $request)
    {
        $tuteur = $this->authenticatedParent($request);
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:120'],
            'prenom' => ['required', 'string', 'max:120'],
            'date_naissance' => ['required', 'date', 'before:today'],
            'classe' => ['required_without:classe_id', 'nullable', 'string', 'max:120'],
            'classe_id' => ['required_without:classe', 'nullable', 'integer', 'exists:classes,id'],
            'statut' => ['required', 'in:nouveau,ancien'],
            'sexe' => ['nullable', 'in:garcon,fille'],
        ]);

        $classeId = $this->resolveClasseId($data['classe_id'] ?? null, $data['classe'] ?? null);
        if (!$classeId) {
            throw ValidationException::withMessages(['classe' => ['La classe sélectionnée est introuvable.']]);
        }
        $annee = DB::table('annees_scolaires')->where('est_courante', true)->first();
        if (!$annee) {
            return response()->json(['message' => 'Aucune année scolaire courante n’est définie. Contactez l’administration.'], 422);
        }

        [$enfant, $inscription] = DB::transaction(function () use ($data, $tuteur, $classeId, $annee) {
            $enfant = Enfant::create([
                'matricule' => $this->generateMatricule(),
                'nom' => trim($data['nom']),
                'prenom' => trim($data['prenom']),
                'date_naissance' => $data['date_naissance'],
                'telephone_parent' => $tuteur->telephone,
                'email_parent' => $tuteur->email,
                'tuteur_id' => $tuteur->id,
                'sexe' => $data['sexe'] ?? null,
            ]);
            $inscription = Inscription::create([
                'enfant_id' => $enfant->id,
                'annee_scolaire_id' => $annee->id,
                'classe_id' => $classeId,
                'statut' => $data['statut'],
            ]);
            return [$enfant, $inscription];
        });

        $this->notifierInscriptionConfirmee($inscription);
        return response()->json([
            'message' => 'Enfant ajouté et inscrit avec succès.',
            'enfant' => $this->enfantPayload($enfant->load('inscriptions.classe')),
        ], Response::HTTP_CREATED);
    }

    public function show(Request $request, int $id)
    {
        $enfant = $this->authenticatedParent($request)->enfants()->with('inscriptions.classe')->findOrFail($id);
        return response()->json(['enfant' => $this->enfantPayload($enfant)]);
    }

    public function reinscrire(Request $request, int $id)
    {
        $tuteur = $this->authenticatedParent($request);
        $enfant = $tuteur->enfants()->findOrFail($id);
        if (!$enfant->inscriptions()->exists()) {
            return response()->json(['message' => 'Cet enfant ne possède aucune inscription antérieure à renouveler.'], 422);
        }
        $data = $request->validate([
            'classe' => ['required_without:classe_id', 'nullable', 'string', 'max:120'],
            'classe_id' => ['required_without:classe', 'nullable', 'integer', 'exists:classes,id'],
        ]);
        $classeId = $this->resolveClasseId($data['classe_id'] ?? null, $data['classe'] ?? null);
        if (!$classeId) {
            throw ValidationException::withMessages(['classe' => ['La classe sélectionnée est introuvable.']]);
        }
        $annee = DB::table('annees_scolaires')->where('est_courante', true)->first();
        if (!$annee) {
            return response()->json(['message' => 'Aucune année scolaire courante n’est définie. Contactez l’administration.'], 422);
        }

        try {
            $inscription = DB::transaction(fn () => Inscription::create([
                'enfant_id' => $enfant->id,
                'annee_scolaire_id' => $annee->id,
                'classe_id' => $classeId,
                'statut' => 'ancien',
            ]));
        } catch (\Illuminate\Database\UniqueConstraintViolationException) {
            return response()->json(['message' => 'Cet enfant possède déjà une inscription pour l’année scolaire courante.'], 409);
        }

        $this->notifierInscriptionConfirmee($inscription);
        return response()->json([
            'message' => 'Réinscription effectuée avec succès.',
            'enfant' => $this->enfantPayload($enfant->fresh()->load('inscriptions.classe')),
        ], Response::HTTP_CREATED);
    }

    private function genererCode(string $telephone, string $type = 'verification'): string
    {
        $code = (string) random_int(100000, 999999);
        Cache::put($this->cleCode($telephone, $type), Hash::make($code), now()->addMinutes(self::CODE_TTL_MINUTES));
        return $code;
    }

    private function verifierCode(string $telephone, string $code, string $type): bool
    {
        $hash = Cache::get($this->cleCode($telephone, $type));
        if (!$hash || !Hash::check($code, $hash)) return false;
        Cache::forget($this->cleCode($telephone, $type));
        return true;
    }

    private function cleCode(string $telephone, string $type): string
    {
        return 'parent:'.$type.':'.hash('sha256', $telephone);
    }

    private function reponseConnexion(Tuteur $tuteur, string $message)
    {
        $token = $tuteur->createToken('parent-web')->plainTextToken;
        return response()->json([
            'message' => $message,
            'token' => $token,
            'user' => $this->parentPayload($tuteur),
        ]);
    }

    private function authenticatedParent(Request $request): Tuteur
    {
        $user = $request->user();
        abort_unless($user instanceof Tuteur, Response::HTTP_FORBIDDEN, 'Cette opération est réservée aux parents.');
        abort_if(!$user->actif, Response::HTTP_FORBIDDEN, 'Ce compte parent est désactivé.');
        return $user;
    }

    private function resolveClasseId(?int $classeId, ?string $libelle): ?int
    {
        if ($classeId) return (int) $classeId;
        if (!$libelle) return null;
        $id = DB::table('classes')->where('libelle', trim($libelle))->value('id');
        return $id ? (int) $id : null;
    }

    private function generateMatricule(): string
    {
        do {
            $matricule = 'EDU-'.now()->format('Y').'-'.Str::upper(Str::random(6));
        } while (Enfant::where('matricule', $matricule)->exists());
        return $matricule;
    }

    private function notifierInscriptionConfirmee(Inscription $inscription): void
    {
        // Le service est fourni par la partie notifications. Il peut être
        // absent tant que cette branche n'a pas encore été fusionnée.
        if (class_exists(NotificationService::class)) {
            app(NotificationService::class)->inscriptionConfirmee($inscription);
        }
    }

    private function parentPayload(Tuteur $tuteur): array
    {
        return [
            'id' => $tuteur->id, 'nom' => $tuteur->nom, 'prenom' => $tuteur->prenom,
            'telephone' => $tuteur->telephone, 'email' => $tuteur->email, 'role' => 'parent',
        ];
    }

    private function enfantPayload(Enfant $enfant): array
    {
        $inscription = $enfant->inscriptions->sortByDesc('created_at')->first();
        $classe = $inscription?->classe?->libelle;

        $paye = $reste = $echeance = null;
        if ($inscription && $inscription->classe) {
            $solde = app(SoldeService::class)->calculer($inscription);
            $paye = (int) $solde['total_paye'];
            $reste = (int) $solde['reste_a_payer'];
            $echeance = $this->prochaineEcheance($inscription);
        }

        return [
            'id' => $enfant->id, 'matricule' => $enfant->matricule, 'nom' => $enfant->nom,
            'prenom' => $enfant->prenom, 'date_naissance' => $enfant->date_naissance?->format('Y-m-d'),
            'classe' => $classe, 'statut' => $inscription?->statut,
            'inscrit_le' => $inscription?->created_at?->toDateString(),
            'paye' => $paye, 'reste' => $reste, 'echeance' => $echeance, 'etat' => null,
        ];
    }

    // Date limite de la première tranche de scolarité pas encore entièrement payée
    private function prochaineEcheance(Inscription $inscription): ?string
    {
        $tranches = DB::table('tranches')
            ->join('frais', 'frais.id', '=', 'tranches.frais_id')
            ->where('frais.annee_scolaire_id', $inscription->annee_scolaire_id)
            ->where('frais.cycle_id', $inscription->classe->cycle_id)
            ->where('frais.type', 'scolarite')
            ->select('tranches.id', 'tranches.montant', 'tranches.date_limite')
            ->orderBy('tranches.numero')
            ->get();

        $payes = DB::table('paiements')
            ->where('inscription_id', $inscription->id)
            ->where('statut', 'valide')
            ->whereNotNull('tranche_id')
            ->select('tranche_id', DB::raw('SUM(montant) as total'))
            ->groupBy('tranche_id')
            ->pluck('total', 'tranche_id');

        foreach ($tranches as $t) {
            if (($payes[$t->id] ?? 0) < $t->montant && $t->date_limite) {
                return \Carbon\Carbon::parse($t->date_limite)->format('d/m/Y');
            }
        }

        return null;
    }
}