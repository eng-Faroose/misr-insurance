# Compute total and percentage; treat sheet values as input checks only

The source sheet has `المجموع` and `النسبة المئوية` columns, but the owner does not trust them. Decision: the Counted Total is always computed as the sum of recorded Core Subject marks, the Percentage is computed at read time from that total and the current sum of Core Subject maxima, and the import only compares the sheet total as a warning. The sheet percentage is ignored.

Consequences: editing a subject maximum immediately changes the displayed percentage. A row whose sheet total disagrees is still imported (with a warning) using the computed total. A mark above the maximum skips the whole row.
