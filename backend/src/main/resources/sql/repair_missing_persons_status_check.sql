ALTER TABLE missing_persons
    DROP CONSTRAINT IF EXISTS missing_persons_status_check,
    ADD CONSTRAINT missing_persons_status_check
        CHECK (status IN (
            'ACTIVE',
            'REVIEWED',
            'REJECTED',
            'UNDER_INVESTIGATION',
            'FOUND_SAFE',
            'FOUND_DECEASED',
            'CLOSED'
        ));
