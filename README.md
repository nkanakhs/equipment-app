# Equipment Library Manager

Τοπική εφαρμογή με Angular, Flask και MySQL 8.4. Το Nginx σερβίρει την Angular και προωθεί τις κλήσεις API και τα αρχεία στο Flask. Ο browser χρησιμοποιεί την ίδια διεύθυνση για όλες τις λειτουργίες.

## Εκκίνηση

Εκτέλεσε τις παρακάτω εντολές από αυτόν τον φάκελο με το Docker Desktop σε Linux containers.

```powershell
docker compose up -d --build --wait
docker compose ps
```

Άνοιξε http://127.0.0.1:8005. Σε νέα βάση ο τοπικός διαχειριστής είναι `admin` με αρχικό κωδικό `QWErty123!@#`. Σε υπάρχουσα βάση ισχύει ο αποθηκευμένος κωδικός. Η υπηρεσία `app` εφαρμόζει τα Alembic migrations πριν ξεκινήσει ο Gunicorn.

Το Compose διατηρεί το όνομα έργου `equipment-library-mysql` και τα volumes `database` και `app-files` του standalone-mysql. Το πρώτο περιέχει τη βάση και το δεύτερο φωτογραφίες, PDF και τοπικά backups. Η εντολή `docker compose down` σταματά την εγκατάσταση με τα volumes στη θέση τους.

Η MySQL είναι διαθέσιμη στο Workbench στη διεύθυνση `127.0.0.1:3307`, με schema `equipment`, χρήστη `equipment` και προεπιλεγμένο κωδικό `local-development-only`. Το Flask συνδέεται εσωτερικά στο `db:3306`. Οι ρυθμίσεις για νέα τοπική εγκατάσταση βρίσκονται στο [.env.example](.env.example).

Οι **Ρυθμίσεις → Backup** κατεβάζουν ZIP με το `data/equipment.sql` και τα uploads. Η επαναφορά γίνεται με εισαγωγή SQL σε άδεια βάση και επαναφορά των αρχείων στο αντίστοιχο volume.

## Καθημερινό development

Ξεκίνα τον Angular dev server από τον φάκελο του project.

```powershell
docker compose -f compose.yaml -f compose.dev.yaml up -d
```

Άνοιξε http://127.0.0.1:8005 όταν ο dev server είναι έτοιμος. Το πρόσθετο αρχείο Compose ρυθμίζει την ίδια υπηρεσία frontend ώστε να χρησιμοποιεί τον Angular dev server και τον κώδικα από τον τοπικό φάκελο. Αποθήκευσε μια αλλαγή σε HTML, TypeScript ή CSS και ο browser θα ενημερωθεί αυτόματα. Η εντολή εκκινεί και τις υπηρεσίες Flask και MySQL που χρειάζεται το frontend. Η πρώτη εκκίνηση εγκαθιστά τις εξαρτήσεις Angular μέσα στο Docker.

Για να επιστρέψεις στο build του Nginx στην ίδια θύρα, εκτέλεσε `docker compose up -d --build`.

## Κώδικας και σημεία επέκτασης

Στο `frontend/src/app/` κάθε λειτουργία έχει δικό της φάκελο. Κάθε οθόνη έχει ένα `.component.ts` και το αντίστοιχο `.component.html`. Το `app.routes.ts` ορίζει τις διαδρομές του Angular Router και φορτώνει τα components και τα δεδομένα τους. Ο κοινός κώδικας βρίσκεται στους φακέλους `core` και `shared`.

| Μελλοντική απαίτηση | Τοπική βάση και σημείο αλλαγής |
|---|---|
| GKE και Secret Manager | Η Angular παράγει στατικά αρχεία, το Flask έχει σημείο εκκίνησης και `/healthz`, οι ρυθμίσεις του Flask διαβάζονται από μεταβλητές `ELM_*`. Για το εταιρικό artifact θα χρειαστεί απόφαση για το πώς θα σερβίρεται το Angular build μαζί με το API σε ένα container, καθώς και ξεχωριστό βήμα για migrations. |
| [Cloud SQL for MySQL](https://cloud.google.com/sql/mysql) | Το `ELM_DATABASE_URL` ορίζει τη σύνδεση. Τα repositories και τα Alembic migrations παραμένουν στο επίπεδο MySQL. Το τοπικό dump είναι ανεξάρτητη διαδρομή στις ρυθμίσεις και χρησιμοποιεί τον client `mariadb-dump`. |
| Εταιρικό APIM | Οι κλήσεις στο [frontend API client](frontend/src/app/core/api.ts), οι σύνδεσμοι αρχείων και τα redirects χρησιμοποιούν το ίδιο origin. Το [Nginx config](frontend/nginx.conf) ορίζει τις διαδρομές προς Flask. Το prefix και το δημόσιο HTTPS origin θα πρέπει να συμφωνηθούν με το APIM. |
| PPC Entra ID | Η [εξουσιοδότηση](app/core/authorization.py) συγκεντρώνει την ανάκτηση ταυτότητας και τον έλεγχο των ρόλων. Οι τοπικοί λογαριασμοί, το cookie συνεδρίας και η διαχείριση κωδικών ανήκουν στις υπηρεσίες `auth` και `sessions`. Το OIDC callback, η ανανέωση συνεδρίας και η αντιστοίχιση των App Roles θα οριστούν με βάση το συμβόλαιο APIM/Entra. |
| Google Cloud Storage | Η [υπηρεσία αρχείων](app/services/files.py) χειρίζεται αποθήκευση, διαγραφή και ανάγνωση. Τα URLs παραμένουν πίσω από τον έλεγχο συνεδρίας του Flask. Το κλειδί μπορεί να προκύπτει από την κατηγορία και το υπάρχον όνομα αρχείου της βάσης. |
| Κεντρικά τεχνικά και audit logs | Η τεχνική έξοδος περνά από Gunicorn/Flask. Η εγγραφή audit στη MySQL συγκεντρώνεται στην `audit_action` και οι αρνήσεις πρόσβασης στην `authenticate_request`. Εκεί μπορούν να προστεθούν δομημένα συμβάντα με τα πεδία του εταιρικού συμβολαίου logging. |

Οι κανόνες για διαθεσιμότητα και αποφυγή διπλής χρέωσης παραμένουν στις υπηρεσίες και στις συναλλαγές MySQL. Η εφαρμογή κλειδώνει την εγγραφή `app_settings` με `SELECT FOR UPDATE` πριν από γράψιμο και χρησιμοποιεί `READ COMMITTED`.

Η Angular αποδίδει τα δεδομένα JSON με bindings και κρατά την κατάσταση των οθονών σε TypeScript. Η λίστα και η καρτέλα εξοπλισμού έχουν δικούς τους φακέλους με TypeScript, HTML και SCSS. Η Angular φορτώνει τα κοινά στυλ από το frontend/src/styles/shared και τους κανόνες οθονών από το frontend/src/styles/features. Το sidebar, η σύνδεση και οι οθόνες εξοπλισμού έχουν δικό τους SCSS. Ο χάρτης χρησιμοποιεί Angular bindings για δείκτες, διαδρομές και χειρονομίες και TypeScript για τη γεωμετρία. Η Jinja2 παραμένει εξάρτηση του Flask.

## Δοκιμές

Η σουίτα Flask απαιτεί ξεχωριστή βάση `equipment_test` και καθαρίζει τα δεδομένα δοκιμών της. Δημιούργησέ την με τον διαχειριστή MySQL και δώσε στον τοπικό χρήστη `equipment` δικαιώματα στο `equipment_test.*`.

```powershell
docker compose run --rm --user root -v "${PWD}/tests:/app/tests:ro" -e ELM_DATABASE_URL=mysql+pymysql://equipment:local-development-only@db:3306/equipment_test app sh -c "pip install pytest==8.3.5 && python -m pytest tests/test_workflows.py -q"
```

Το 	ests/browser-smoke.mjs εκτελεί σενάρια Chromium μέσω Playwright. Χρησιμοποίησε απομονωμένο Compose project με δική του βάση, επειδή η δοκιμή δημιουργεί εξοπλισμό, χρεώσεις και χρήστες. Τα ELM_BASE_URL και BROWSER_EXECUTABLE ορίζουν τη διεύθυνση της δοκιμαστικής εγκατάστασης και το εκτελέσιμο του Chromium.
