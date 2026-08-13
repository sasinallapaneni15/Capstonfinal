using loyalty from '../db/schema';

@path: '/loyalty'
service LoyaltyService {

    entity Customers as projection on loyalty.Customers;

    entity Transactions as projection on loyalty.Transactions;

    entity Redemptions as projection on loyalty.Redemptions;

}
