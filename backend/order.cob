       >>SOURCE FREE
       IDENTIFICATION DIVISION.
       PROGRAM-ID. TRINKETOPIA-ORDER.

       DATA DIVISION.
       WORKING-STORAGE SECTION.
       01 CMD-LINE            PIC X(120).
       01 ARG1                PIC X(20).
       01 ARG2                PIC X(20).
       01 ARG3                PIC X(20).
       01 ARG4                PIC X(20).

       01 TOTAL-FLOWERS       PIC 9(4) VALUE 0.
       01 EXTRA-SMALL         PIC 9(4) VALUE 0.
       01 EXTRA-BIG           PIC 9(4) VALUE 0.
       01 NAME-LETTERS        PIC 9(4) VALUE 0.

       01 BASE-PRICE          PIC 9(5) VALUE 130.
       01 EXTRA-FEE           PIC 9(5) VALUE 0.
       01 NAME-FEE            PIC 9(5) VALUE 0.
       01 GRAND-TOTAL         PIC 9(6) VALUE 0.

       PROCEDURE DIVISION.
           ACCEPT CMD-LINE FROM COMMAND-LINE

           UNSTRING CMD-LINE DELIMITED BY ALL SPACES
               INTO ARG1 ARG2 ARG3 ARG4
           END-UNSTRING

           COMPUTE TOTAL-FLOWERS = FUNCTION NUMVAL(ARG1)
           COMPUTE EXTRA-SMALL  = FUNCTION NUMVAL(ARG2)
           COMPUTE EXTRA-BIG    = FUNCTION NUMVAL(ARG3)
           COMPUTE NAME-LETTERS = FUNCTION NUMVAL(ARG4)

           IF TOTAL-FLOWERS < 8
               DISPLAY 'ERROR Please_choose_at_least_8_flowers'
               GOBACK
           END-IF

           IF TOTAL-FLOWERS > 100 OR NAME-LETTERS > 12 OR
               EXTRA-SMALL + EXTRA-BIG NOT = TOTAL-FLOWERS - 8
               DISPLAY 'ERROR Invalid_order_quantities'
               GOBACK
           END-IF

           COMPUTE EXTRA-FEE = (EXTRA-SMALL * 10) + (EXTRA-BIG * 15)
           COMPUTE NAME-FEE  = NAME-LETTERS * 5
           COMPUTE GRAND-TOTAL = BASE-PRICE + EXTRA-FEE + NAME-FEE

           DISPLAY 'BASE ' BASE-PRICE
           DISPLAY 'EXTRA ' EXTRA-FEE
           DISPLAY 'NAME ' NAME-FEE
           DISPLAY 'TOTAL ' GRAND-TOTAL

           GOBACK.
       END PROGRAM TRINKETOPIA-ORDER.
