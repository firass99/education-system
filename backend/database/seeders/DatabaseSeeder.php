<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\Enrollment;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /** Unsplash photo URL, sized for course cards. */
    private function photo(string $id): string
    {
        return "https://images.unsplash.com/photo-{$id}?auto=format&fit=crop&w=1200&q=75";
    }

    /**
     * Realistic French demo data: an administrator, teachers who own the courses,
     * families, a full catalog and six months of enrollments.
     * Demo logins (password "password"):
     *   admin@school.com, teacher@school.com, student@school.com, parent@school.com.
     */
    public function run(): void
    {
        mt_srand(42); // deterministic: same data on every fresh seed
        $password = Hash::make('password');

        // ---- Roles -------------------------------------------------------------
        $adminRole   = Role::create(['name' => 'admin',   'description' => 'Administrateur de la plateforme']);
        $teacherRole = Role::create(['name' => 'teacher', 'description' => 'Enseignant']);
        $studentRole = Role::create(['name' => 'student', 'description' => 'Élève']);
        $parentRole  = Role::create(['name' => 'parent',  'description' => 'Parent / tuteur']);

        // ---- Administrator (runs the platform, teaches nothing) --------------------
        User::create([
            'name' => 'Nadia Belkacem', 'email' => 'admin@school.com', 'password' => $password,
            'role_id' => $adminRole->id, 'phone' => '+33 6 12 34 56 01',
        ]);

        // ---- Teachers (own the courses) ---------------------------------------------
        $teachers = [];
        foreach ([
            'math'     => ['Claire Martin',   'teacher@school.com'],
            'science'  => ['Karim Benali',    'karim.benali@school.com'],
            'language' => ['Amira Haddad',    'amira.haddad@school.com'],
            'code'     => ['Lucas Moreau',    'lucas.moreau@school.com'],
            'arts'     => ['Elena Rossi',     'elena.rossi@school.com'],
            'society'  => ['Thomas Lefèvre',  'thomas.lefevre@school.com'],
        ] as $key => [$name, $email]) {
            $teachers[$key] = User::create([
                'name' => $name, 'email' => $email, 'password' => $password, 'role_id' => $teacherRole->id,
            ]);
        }

        // ---- Families ------------------------------------------------------------
        // [parent name, parent email, phone, [[child name, child email, date of birth], ...]]
        $families = [
            ['Sophie Dubois',     'parent@school.com',           '+33 6 12 34 56 10', [['Adam Dubois', 'student@school.com', '2008-05-15'], ['Léa Dubois', 'lea@school.com', '2010-09-20']]],
            ['Omar Haddad',       'omar.haddad@mail.fr',         '+33 6 12 34 56 11', [['Yasmine Haddad', 'yasmine.haddad@mail.fr', '2009-02-11'], ['Rayan Haddad', 'rayan.haddad@mail.fr', '2011-07-03']]],
            ['Isabelle Laurent',  'isabelle.laurent@mail.fr',    '+33 6 12 34 56 12', [['Hugo Laurent', 'hugo.laurent@mail.fr', '2008-11-30']]],
            ['Miguel Alvarez',    'miguel.alvarez@mail.fr',      '+33 6 12 34 56 13', [['Sofia Alvarez', 'sofia.alvarez@mail.fr', '2009-04-22'], ['Mateo Alvarez', 'mateo.alvarez@mail.fr', '2012-01-09']]],
            ['Nathalie Petit',    'nathalie.petit@mail.fr',      '+33 6 12 34 56 14', [['Jules Petit', 'jules.petit@mail.fr', '2008-08-17']]],
            ['Julien Bernard',    'julien.bernard@mail.fr',      '+33 6 12 34 56 15', [['Louis Bernard', 'louis.bernard@mail.fr', '2010-03-05'], ['Chloé Bernard', 'chloe.bernard@mail.fr', '2011-12-14']]],
            ['Aïcha Traoré',      'aicha.traore@mail.fr',        '+33 6 12 34 56 16', [['Mariam Traoré', 'mariam.traore@mail.fr', '2009-06-28']]],
        ];

        $students = [];
        foreach ($families as [$pName, $pEmail, $phone, $children]) {
            $parent = User::create([
                'name' => $pName, 'email' => $pEmail, 'password' => $password,
                'role_id' => $parentRole->id, 'phone' => $phone,
            ]);
            foreach ($children as [$cName, $cEmail, $dob]) {
                $students[] = User::create([
                    'name' => $cName, 'email' => $cEmail, 'password' => $password,
                    'role_id' => $studentRole->id, 'parent_id' => $parent->id, 'date_of_birth' => $dob,
                ]);
            }
        }

        // Independent (adult) learners without a linked parent
        foreach ([
            ['Ethan Girard', 'ethan.girard@mail.fr', '2004-10-02'],
            ['Lina Saleh', 'lina.saleh@mail.fr', '2005-01-19'],
            ['Manon Roux', 'manon.roux@mail.fr', '2003-05-07'],
            ['Nicolas Fontaine', 'nicolas.fontaine@mail.fr', '2004-12-23'],
            ['Fatima Zahra El Idrissi', 'fatima.elidrissi@mail.fr', '2005-08-30'],
            ['Antoine Mercier', 'antoine.mercier@mail.fr', '2003-03-15'],
        ] as [$name, $email, $dob]) {
            $students[] = User::create([
                'name' => $name, 'email' => $email, 'password' => $password,
                'role_id' => $studentRole->id, 'date_of_birth' => $dob,
            ]);
        }

        // A wider cohort of independent learners so the catalogue, charts and
        // "most popular" rankings look like a platform in real use.
        $firstNames = ['Inès', 'Noah', 'Jade', 'Gabriel', 'Louise', 'Raphaël', 'Emma', 'Arthur', 'Alice', 'Mohamed',
            'Rose', 'Liam', 'Anna', 'Sacha', 'Mila', 'Nathan', 'Lou', 'Tom', 'Zoé', 'Ilyes', 'Camille', 'Paul',
            'Sarah', 'Maël', 'Nour', 'Victor', 'Ambre', 'Elias', 'Lucie', 'Yanis', 'Clara', 'Samuel', 'Salomé',
            'Adrien', 'Romane', 'Kenza', 'Théo', 'Juliette', 'Ismaël', 'Margaux'];
        $lastNames = ['Garnier', 'Chevalier', 'Lambert', 'Rousseau', 'Faure', 'André', 'Blanc', 'Guerin', 'Boyer',
            'Henry', 'Morel', 'Fournier', 'Gauthier', 'Perrin', 'Robin', 'Clement', 'Morin', 'Nicolas', 'Mathieu',
            'Benhamou', 'Diallo', 'Nguyen', 'Mansouri', 'Da Silva', 'Lopez', 'Kone', 'Bouaziz', 'Marchand'];
        $usedEmails = [];
        for ($n = 0; $n < 100; $n++) {
            $first = $firstNames[mt_rand(0, count($firstNames) - 1)];
            $last  = $lastNames[mt_rand(0, count($lastNames) - 1)];
            $base  = Str::slug($first, '').'.'.Str::slug($last, '');
            $email = $base.'@mail.fr';
            for ($k = 2; isset($usedEmails[$email]); $k++) {
                $email = $base.$k.'@mail.fr';
            }
            $usedEmails[$email] = true;

            $students[] = User::create([
                'name' => "$first $last", 'email' => $email, 'password' => $password,
                'role_id' => $studentRole->id,
                'date_of_birth' => sprintf('%d-%02d-%02d', mt_rand(2002, 2012), mt_rand(1, 12), mt_rand(1, 28)),
                'created_at' => now()->subDays(mt_rand(5, 190)),
            ]);
        }

        // ---- Categories ------------------------------------------------------------
        $categories = [];
        foreach ([
            'math'     => ['Mathématiques', 'Algèbre, géométrie, analyse et statistiques, des bases jusqu\'au niveau examen.'],
            'science'  => ['Sciences', 'Physique, chimie et biologie, avec des expériences concrètes et des exemples du quotidien.'],
            'language' => ['Langues', 'Lire, écrire et parler : français, anglais et écriture créative.'],
            'code'     => ['Informatique', 'Programmation, développement web et intelligence artificielle, pour débutants et confirmés.'],
            'arts'     => ['Arts et musique', 'Dessin, peinture, solfège et instruments.'],
            'society'  => ['Histoire et géographie', "L'histoire, la géographie et les idées qui ont façonné le monde moderne."],
            'business' => ['Économie et gestion', "Finances personnelles, économie et bases de l'entrepreneuriat."],
            'skills'   => ['Méthodologie', 'Apprendre à apprendre : prise de notes, mémorisation et préparation aux examens.'],
        ] as $key => [$name, $description]) {
            $categories[$key] = CourseCategory::create([
                'name' => $name, 'slug' => Str::slug($name), 'description' => $description, 'is_active' => true,
            ]);
        }

        // ---- Courses ----------------------------------------------------------------
        // [title, category, teacher, level, price, hours, max students, photo id, published, description]
        $catalog = [
            ["Les bases de l'algèbre", 'math', 'math', 'beginner', 0, 40, 40, '1509228468518-180dd4864904', true,
                "Construisez des bases solides en algèbre : variables, équations, inéquations et fonctions.\n\nChaque chapitre associe de courtes leçons vidéo à des exercices corrigés, pour savoir exactement où vous en êtes avant d'avancer."],
            ['Analyse avancée', 'math', 'math', 'advanced', 49.99, 60, 25, '1635070041078-e363dbe005cb', true,
                "Limites, dérivées, intégrales et suites, enseignées avec l'intuition d'abord et des applications concrètes.\n\nIdéal pour les élèves de terminale qui préparent les études supérieures."],
            ['Statistiques et probabilités', 'math', 'math', 'intermediate', 29.99, 30, 30, '1551288049-bebda4e38f71', true,
                "Apprenez à lire les données avec assurance : moyennes, dispersion, probabilités, lois et tests, à partir de jeux de données réels."],
            ['Introduction à la physique', 'science', 'science', 'beginner', 0, 35, 40, '1636466497217-26a8cbeaf0aa', true,
                "Mouvement, forces, énergie et ondes expliqués à travers des phénomènes du quotidien et des expériences simples à faire chez soi."],
            ['Les bases de la chimie', 'science', 'science', 'beginner', 29.99, 30, 30, '1603126857599-f6e157fa2fe6', true,
                "Atomes, molécules, tableau périodique et réactions chimiques. Avec des démonstrations en laboratoire et des fiches guidées."],
            ['Biologie du corps humain', 'science', 'science', 'intermediate', 39.99, 36, 30, '1530026405186-ed1f139313f8', true,
                "Découvrez les grands systèmes du corps humain : le cœur, les poumons, le cerveau et le système immunitaire."],
            ['Atelier de travaux pratiques', 'science', 'science', 'intermediate', 19.99, 15, 16, '1554475901-4538ddfbccc2', false,
                "Un atelier pratique pour concevoir une expérience, noter ses observations et rédiger un compte rendu clair."],
            ['Grammaire et expression écrite', 'language', 'language', 'intermediate', 0, 25, 40, '1455390582262-044cdead277a', true,
                "Maîtrisez la grammaire, la ponctuation et la construction des paragraphes, puis mettez-les en pratique dans vos rédactions."],
            ['Anglais pour débutants', 'language', 'language', 'beginner', 24.99, 30, 25, '1546521343-4eb2c01aa44b', true,
                "Parlez anglais dès le premier jour : salutations, conversations du quotidien, prononciation et grammaire essentielle."],
            ["Atelier d'écriture créative", 'language', 'language', 'intermediate', 34.99, 20, 20, '1550592704-6c76defa9985', true,
                "Trouvez votre voix à travers la nouvelle, la poésie et le récit personnel, avec un retour chaque semaine sur vos textes."],
            ['Programmation en Python', 'code', 'code', 'beginner', 59.99, 50, 35, '1526379095098-d400fd0bf935', true,
                "Apprenez à coder avec Python : variables, boucles, fonctions et structures de données, puis réalisez trois petits projets."],
            ['Bootcamp développement web', 'code', 'code', 'intermediate', 79.99, 80, 30, '1498050108023-c5249f4df085', true,
                "HTML, CSS et JavaScript, de zéro jusqu'à un site responsive en ligne. Basé sur des projets, prêt pour votre portfolio."],
            ['Les essentiels de JavaScript', 'code', 'code', 'intermediate', 44.99, 35, 30, '1555066931-4365d14bab8c', true,
                "JavaScript moderne en profondeur : fonctions, tableaux et objets, le DOM, les événements et les appels d'API."],
            ["Introduction à l'intelligence artificielle", 'code', 'code', 'advanced', 69.99, 45, 25, '1677442136019-21780ecad995', true,
                "Ce qu'est l'IA et comment elle fonctionne : recherche, apprentissage automatique et réseaux de neurones, ainsi que les questions éthiques qu'ils posent."],
            ['Dessin et peinture', 'arts', 'arts', 'beginner', 19.99, 20, 20, '1513364776144-60967b0f800f', true,
                "Croquis, ombres, théorie des couleurs et peinture acrylique, pas à pas. Aucune expérience requise."],
            ['Solfège et théorie musicale', 'arts', 'arts', 'beginner', 0, 18, 40, '1507838153414-b4b713384a76', true,
                "Lisez une partition, comprenez les gammes, les accords et le rythme, et entraînez votre oreille avec de courts exercices quotidiens."],
            ['Guitare pour débutants', 'arts', 'arts', 'beginner', 29.99, 24, 20, '1511379938547-c1f69419868d', true,
                "Apprenez vos premiers accords, rythmiques et morceaux, avec une vidéo claire pour chaque technique."],
            ['Histoire du monde', 'society', 'society', 'intermediate', 0, 45, 40, '1461360370896-922624d12aa1', true,
                "Des premières civilisations à l'époque contemporaine : les événements, les personnages et les idées qui ont façonné notre monde."],
            ['Géographie du monde', 'society', 'society', 'beginner', 14.99, 25, 35, '1524661135-423995f22d0b', true,
                "Continents, climats, populations et ressources, et l'influence de la géographie sur les cultures et l'économie."],
            ['Gérer son budget', 'business', 'society', 'beginner', 0, 12, 50, '1454165804606-c3d57bc86b40', true,
                "Budget, épargne, intérêts et consommation responsable : les compétences financières indispensables avant la vie active."],
            ["Introduction à l'économie", 'business', 'society', 'intermediate', 34.99, 30, 30, '1520607162513-77705c0f0d4a', false,
                "Offre et demande, marchés, inflation et commerce international, expliqués avec l'actualité et des modèles simples."],
            ['Méthodes de travail et préparation aux examens', 'skills', 'language', 'beginner', 0, 10, 60, '1488190211105-8b0e65b80b4e', true,
                "Des techniques éprouvées pour prendre des notes, mémoriser, gérer son temps et rester serein le jour de l'examen."],
        ];

        $courses = [];
        foreach ($catalog as $i => [$title, $cat, $teacher, $level, $price, $hours, $max, $photo, $published, $description]) {
            $courses[] = Course::create([
                'title'          => $title,
                'slug'           => Str::slug($title),
                'description'    => $description,
                'category_id'    => $categories[$cat]->id,
                'instructor_id'  => $teachers[$teacher]->id,
                'level'          => $level,
                'price'          => $price,
                'duration_hours' => $hours,
                'max_students'   => $max,
                'image'          => $this->photo($photo),
                'is_published'   => $published,
                'created_at'     => now()->subDays(200 - $i * 6), // newest courses last
            ]);
        }

        // ---- Enrollments ------------------------------------------------------------
        $enroll = function (User $student, Course $course, string $status, int $progress, ?float $grade, int $daysAgo) {
            Enrollment::create([
                'student_id'   => $student->id,
                'course_id'    => $course->id,
                'status'       => $status,
                'progress'     => $progress,
                'grade'        => $grade,
                'enrolled_at'  => now()->subDays($daysAgo),
                'completed_at' => $status === 'completed' ? now()->subDays(max($daysAgo - 45, 1)) : null,
            ]);
        };

        // Hand-picked history for the demo accounts, so their dashboards tell a clear story
        [$adam, $lea] = [$students[0], $students[1]];
        $enroll($adam, $courses[0], 'active', 65, null, 40);       // Algèbre
        $enroll($adam, $courses[10], 'active', 38, null, 22);      // Python
        $enroll($adam, $courses[3], 'active', 82, null, 75);       // Physique
        $enroll($adam, $courses[7], 'completed', 100, 92.5, 150);  // Grammaire
        $enroll($adam, $courses[21], 'completed', 100, 88, 120);   // Méthodes de travail
        $enroll($adam, $courses[16], 'dropped', 15, null, 95);     // Guitare
        $enroll($lea, $courses[14], 'active', 54, null, 30);       // Dessin
        $enroll($lea, $courses[8], 'active', 20, null, 12);        // Anglais
        $enroll($lea, $courses[15], 'completed', 100, 95, 110);    // Solfège

        // Everyone else: 2-5 courses each, spread over the last six months.
        // Picks are weighted so free and beginner courses draw the biggest crowds,
        // and a course never takes more active students than its capacity.
        $weight = fn(Course $c) => match ($c->level) { 'beginner' => 4, 'intermediate' => 3, default => 2 }
            + ((float) $c->price === 0.0 ? 2 : 0);
        $active = [];
        foreach ([$adam, $lea] as $demo) {
            foreach (Enrollment::where('student_id', $demo->id)->where('status', 'active')->pluck('course_id') as $id) {
                $active[$id] = ($active[$id] ?? 0) + 1;
            }
        }

        $open = collect($courses)->where('is_published', true)->values();
        foreach (array_slice($students, 2) as $student) {
            $pool = $open->all();
            $picked = [];
            for ($take = mt_rand(2, 5); $take > 0 && $pool; $take--) {
                $roll = mt_rand(1, array_sum(array_map($weight, $pool)));
                foreach ($pool as $idx => $c) {
                    if (($roll -= $weight($c)) <= 0) {
                        $picked[] = $c;
                        unset($pool[$idx]);
                        break;
                    }
                }
            }

            foreach ($picked as $course) {
                $daysAgo = mt_rand(3, 175);
                $roll = mt_rand(1, 100);
                $hasSeat = ($active[$course->id] ?? 0) < ($course->max_students ?: PHP_INT_MAX);
                if ($roll <= 55 && $hasSeat) {
                    $active[$course->id] = ($active[$course->id] ?? 0) + 1;
                    $enroll($student, $course, 'active', mt_rand(5, 95), null, $daysAgo);
                } elseif ($roll <= 88) {
                    $enroll($student, $course, 'completed', 100, mt_rand(620, 990) / 10, max($daysAgo, 50));
                } else {
                    $enroll($student, $course, 'dropped', mt_rand(0, 30), null, $daysAgo);
                }
            }
        }
    }
}
