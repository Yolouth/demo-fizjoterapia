# VERDE FIZJO — strona gabinetu i panel właściciela

Kompletna demonstracja fikcyjnego gabinetu fizjoterapii w języku polskim. Astro 5, React 19, TypeScript, Tailwind CSS 4 i ikony Lucide. Publiczna strona składa się z trzech podstron, a panel właściciela z pięciu zakładek. Nie wymaga serwera bazodanowego.

## Uruchomienie

Wymagania: Node.js 22 i npm. Rozpakuj archiwum i w katalogu `verde-fizjo` uruchom:

```bash
npm install
npm run dev
```

Otwórz `http://localhost:4321`. Panel właściciela: `http://localhost:4321/admin`.

```bash
npm run test    # testy logiki współdzielonego magazynu
npm run check   # kontrola typów i komponentów Astro
npm run build   # budowanie wersji produkcyjnej
npm run preview # podgląd zbudowanej strony
```

## Scenariusz prezentacji klientowi

### 1. Rezerwacja od strony pacjenta

1. Wejdź na `/`, przełącz obszary dolegliwości w sekcji „Gdzie odczuwasz dyskomfort?” i przejrzyj cennik.
2. Wybierz „Umów wizytę” albo „Wybierz” przy usłudze. W kroku 1 zaznacz rodzaj wizyty i specjalistę.
3. W kroku 2 wybierz dostępny dzień i godzinę. Niedziele, daty przeszłe, wyłączone dni pracy, godziny poza otwarciem i kolidujące rezerwacje są niedostępne. Uwzględniany jest pełny czas wizyty.
4. W kroku 3 wpisz fikcyjne dane, np. `Jan Testowy`, `000 000 000`, `jan.testowy@example.com`, oraz przykładową dolegliwość. Potwierdź użycie danych demonstracyjnych. Zapisz numer rezerwacji.
5. Rezerwacja otrzyma status „Oczekująca” i zablokuje termin u wybranego specjalisty. Nie jest wysyłany SMS ani e-mail.

### 2. Logowanie do panelu i obsługa rezerwacji

1. Otwórz `/admin` w drugiej karcie tej samej przeglądarki i pod tym samym adresem serwera (ten sam protokół, host i port).
2. Użyj hasła **`fizjo123`** lub przycisku **„Szybkie logowanie demo”**. Sesja demonstracyjna jest zapisywana w `sessionStorage`.
3. W zakładce „Wizyty i kalendarz” wyszukaj zapisany numer, nazwisko lub telefon. Możesz filtrować po statusie, specjaliście i dacie. KPI pokazują dzisiejsze nieanulowane wizyty, wszystkie oczekujące oraz sumę cen wszystkich nieanulowanych wizyt (nie jest to rozliczenie płatności).
4. Kliknij „Potwierdź”, „Zakończ” lub „Anuluj”. Potwierdzenie i zakończenie zachowują blokadę terminu, anulowanie zwalnia go. Anulowane wizyty pozostają w historii.
5. Kliknij „Dodaj do kartoteki pacjentów”. Panel otworzy nową kartę, uzupełnioną danymi z rezerwacji. Istniejąca karta jest rozpoznawana przez identyfikator lub adres e-mail; operacja nie tworzy duplikatów. Skala bólu nowej karty pozostaje oznaczona jako nieoceniona do czasu uzupełnienia danych lub pierwszego pomiaru.

### 3. Kartoteka i postępy — zakładka „Pacjenci”

W kartotece są cztery fikcyjne osoby: Maria Nowak, Jakub Wiśniewski, Ewa Kowalczyk i Michał Kamiński, z różnymi dolegliwościami, statusami, zaleceniami, notatkami i pomiarami. Wyszukaj pacjenta po nazwisku, telefonie, adresie e-mail lub dolegliwości. Możesz też filtrować status lub utworzyć kartę ręcznie przez „Dodaj pacjenta”.

- Otwórz kartę Marii Nowak. Zobacz ból początkowy 7/10, aktualny 3/10 i zmianę o −4 punkty.
- Użyj „Edytuj dane”, aby zmienić rozpoznanie, dane kontaktowe, poziom bólu lub status.
- Zmień „Zestaw ćwiczeń domowych” i „Zalecenia na co dzień”, kliknij „Zapisz zalecenia”. Zaktualizuje się data zapisu.
- Dodaj notatkę z datą i rodzajem wizyty, np. „Terapia manualna”. Zapisz ją, zmodyfikuj lub usuń. Historia jest uporządkowana od najnowszej daty.
- W sekcji „Postępy i skala bólu (VAS)” dodaj datowany pomiar, np. 2/10, wpisz wynik testu funkcjonalnego i komentarz. Zmiana bólu jest liczona względem poziomu początkowego; najnowszy chronologicznie pomiar aktualizuje bieżący poziom. Pomiary można edytować i usuwać.

### 4. Zmiany na stronie w czasie rzeczywistym

Otwórz stronę publiczną przez „Zobacz stronę na żywo” (nowa karta). Zapisuj zmiany w panelu i obserwuj drugą kartę:

| Zakładka | Przykład testu | Oczekiwany efekt |
|---|---|---|
| Cennik i rodzaje wizyt | Zmień cenę pierwszej wizyty na 220 zł | Nowa cena na `/` i `/rezerwacja`; wcześniejsze rezerwacje zachowują cenę zapisu |
| Cennik i rodzaje wizyt | Ukryj masaż | Usługa znika z cennika i wyboru wizyty, ale pozostaje w historii |
| Specjaliści i grafik pracy | Wyłącz poniedziałek u Anny i zapisz | Poniedziałki u Anny są niedostępne w kalendarzu, istniejące wizyty nie są anulowane |
| Specjaliści i grafik pracy | Zmień nazwisko, opis lub adres zdjęcia | Zmiana w wyborze specjalisty; profil prowadzącej także na stronie głównej |
| Ustawienia gabinetu | Zmień telefon, godziny lub parking | Aktualizacja odpowiednich danych kontaktowych, stopki i godzin rezerwacji |
| Ustawienia gabinetu | Włącz komunikat, wpisz treść i zapisz | Komunikat pojawia się nad nawigacją wszystkich publicznych podstron |
| Wizyty i kalendarz | Anuluj nową rezerwację | Godzina zostaje zwolniona, jeśli nie ma innej blokady |

W ustawieniach można też zmienić odnośnik SMS/WhatsApp oraz adres mapy. Adres do wyznaczania trasy jest tworzony na podstawie adresu gabinetu; osadzona mapa ma osobne pole URL i należy je dostosować przy zmianie lokalizacji.

### 5. Przywracanie danych demonstracyjnych

„Przywróć dane demo” w górnym pasku wymaga potwierdzenia. Usuwa lokalne modyfikacje, rezerwacje, pacjentów i wiadomości, a następnie odtwarza zestaw początkowy. Terminy i daty przykładowe są tworzone względem bieżącego dnia przy załadowaniu projektu. „Wyloguj się” kończy sesję panelu, ale nie usuwa danych.

## Struktura projektu

```text
src/
  components/
    Admin.tsx       # logowanie, nawigacja, pięć modułów, kartoteka
    Booking.tsx     # trzyetapowy formularz rezerwacji
    Contact.tsx     # dane kontaktowe, mapa i formularz
    Home.tsx        # strona główna, obszary pomocy, cennik
    Shell.tsx       # nawigacja publiczna, komunikat i stopka
  data/
    studio.ts       # typy i początkowe dane demonstracyjne
  lib/
    storage.ts      # wspólny magazyn, subskrypcja, terminy, migracja
  layouts/
    Layout.astro    # wspólny układ stron publicznych
  pages/
    index.astro
    rezerwacja.astro
    kontakt.astro
    admin.astro
  styles/
    global.css
    admin.css
tests/storage.cjs   # testy logiki bez uruchamiania przeglądarki
```

## Wspólne dane i zgodność z częścią 1

`studio.ts` definiuje model danych, `storage.ts` udostępnia `getStudio()`, `updateStudio()`, `saveStudio()`, `useStudio()` i `resetStudio()`. Wszystkie moduły korzystają z tego samego klucza `verde-fizjo:v1` w `localStorage`. Magazyn obejmuje `services`, `specialists`, `clinicInfo`, `appointments`, `patients`, `therapyRecords` (starszy model) oraz `inquiries`. Notatki i pomiary nowej kartoteki znajdują się w `patients[].sessions` i `patients[].progress`. Stare klucze `clinic` i `bookings` z części 1 są odczytywane jako `clinicInfo` i `appointments`; istniejące dane pozostają zachowane. Brakujące pola otrzymują wartości domyślne. Nie ma osobnej bazy panelu.

React używa `useSyncExternalStore`; własne zdarzenie aktualizuje komponenty w bieżącej karcie, a zdarzenie `storage` aktualizuje pozostałe karty tego samego źródła. Dane zapisywane są po zatwierdzeniu formularza lub naciśnięciu przycisku zmiany statusu/widoczności.

## Bezpieczeństwo i ograniczenia

**Wyłącznie demonstracja.** Hasło jest jawne, a blokada logowania działa po stronie klienta. Nie jest to rzeczywista kontrola dostępu. Każdy, kto ma dostęp do tej przeglądarki, może odczytać lub zmienić `localStorage`. Dane nie synchronizują się między urządzeniami, profilami przeglądarki ani użytkownikami. Jednoczesne zapisy w różnych kartach nie są transakcjami bazodanowymi. Formularze nie wysyłają wiadomości ani powiadomień.

Nie wprowadzaj prawdziwych danych osobowych, danych kontaktowych ani danych o zdrowiu. Numery PWZFz, opinie, pacjenci, adres i dane kontaktowe są fikcyjne lub ilustracyjne. Zdjęcia, czcionki i mapa korzystają z zewnętrznych adresów i wymagają dostępu do internetu. Przed wdrożeniem produkcyjnym potrzebne są m.in. serwerowa autoryzacja i role, bezpieczna baza, transakcyjna rezerwacja, szyfrowanie, historia dostępu, kopie zapasowe oraz ocena wymogów RODO i dokumentacji medycznej.

## Weryfikacja tej wersji

Testy magazynu danych przeszły pomyślnie, w tym migracja danych, blokowanie i zwalnianie terminów, zmiana cen, widoczność usług, grafik, tworzenie kartoteki, zapis notatek i pomiarów, ustawienia oraz reset. Sprawdzono składnię plików TS/TSX. Pełny build Astro, kontrola typów komponentów i testy w przeglądarce nie zostały wykonane w środowisku przygotowania, ponieważ pakiety npm nie były dostępne lokalnie. Po instalacji zależności uruchom powyższe polecenia i wykonaj scenariusz prezentacji.
