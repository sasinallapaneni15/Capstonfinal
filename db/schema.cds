namespace loyalty;

using { cuid, managed } from '@sap/cds/common';

entity Customers : cuid, managed {
    name        : String(100);
    email       : String(150);
    totalPoints : Integer default 0;
    tier        : String(20) default 'Bronze';

    transactions : Association to many Transactions
        on transactions.customer = $self;

    redemptions : Association to many Redemptions
        on redemptions.customer = $self;
}

entity Transactions : cuid, managed {
    customer     : Association to one Customers;
    channel      : String(20);
    amount       : Decimal(10,2);
    txnDate      : DateTime;
    pointsEarned : Integer;
}

entity Redemptions : cuid, managed {
    customer    : Association to one Customers;
    pointsUsed  : Integer;
    redeemDate  : DateTime;
    remarks     : String(255);
}