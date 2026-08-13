const cds = require('@sap/cds');

module.exports = cds.service.impl(async function () {

    const {
        Customers,
        Transactions,
        Redemptions
    } = this.entities;


    // =========================================================
    // FUNCTION: Calculate Customer Points and Loyalty Tier
    // =========================================================

    async function calculateCustomer(customerID) {

        if (!customerID) {
            return;
        }

        // -----------------------------------------------------
        // Total Points Earned
        // -----------------------------------------------------

        const earnedResult = await SELECT.one
            .from(Transactions)
            .columns('sum(pointsEarned) as totalEarned')
            .where({
                customer_ID: customerID
            });

        const totalEarned =
            Number(earnedResult?.totalEarned || 0);


        // -----------------------------------------------------
        // Total Points Used
        // -----------------------------------------------------

        const usedResult = await SELECT.one
            .from(Redemptions)
            .columns('sum(pointsUsed) as totalUsed')
            .where({
                customer_ID: customerID
            });

        const totalUsed =
            Number(usedResult?.totalUsed || 0);


        // -----------------------------------------------------
        // Calculate Available Points
        // -----------------------------------------------------

        const totalPoints =
            totalEarned - totalUsed;


        // -----------------------------------------------------
        // Calculate Loyalty Tier
        // -----------------------------------------------------

        let tier;

        if (totalPoints >= 1000) {

            tier = 'Platinum';

        } else if (totalPoints >= 700) {

            tier = 'Gold';

        } else if (totalPoints >= 400) {

            tier = 'Silver';

        } else {

            tier = 'Bronze';
        }


        // -----------------------------------------------------
        // Update Customer
        // -----------------------------------------------------

        await UPDATE(Customers)
            .set({
                totalPoints: totalPoints,
                tier: tier
            })
            .where({
                ID: customerID
            });
    }


    // =========================================================
    // AFTER READ CUSTOMERS
    // =========================================================

    this.after('READ', 'Customers', async (customers) => {

        if (!customers) {
            return;
        }

        const customerList =
            Array.isArray(customers)
                ? customers
                : [customers];


        for (const customer of customerList) {

            if (!customer.ID) {
                continue;
            }

            await calculateCustomer(customer.ID);

            // Re-read calculated values
            const updatedCustomer =
                await SELECT.one
                    .from(Customers)
                    .where({
                        ID: customer.ID
                    });

            if (updatedCustomer) {

                customer.totalPoints =
                    updatedCustomer.totalPoints;

                customer.tier =
                    updatedCustomer.tier;
            }
        }
    });


    // =========================================================
    // AFTER CREATE TRANSACTION
    // =========================================================

    this.after('CREATE', 'Transactions', async (transaction) => {

        if (transaction.customer_ID) {

            await calculateCustomer(
                transaction.customer_ID
            );
        }
    });


    // =========================================================
    // AFTER UPDATE TRANSACTION
    // =========================================================

    this.after('UPDATE', 'Transactions', async (transaction) => {

        if (transaction.customer_ID) {

            await calculateCustomer(
                transaction.customer_ID
            );
        }
    });


    // =========================================================
    // AFTER DELETE TRANSACTION
    // =========================================================

    this.after('DELETE', 'Transactions', async (transaction) => {

        if (transaction.customer_ID) {

            await calculateCustomer(
                transaction.customer_ID
            );
        }
    });


    // =========================================================
    // AFTER CREATE REDEMPTION
    // =========================================================

    this.after('CREATE', 'Redemptions', async (redemption) => {

        if (redemption.customer_ID) {

            await calculateCustomer(
                redemption.customer_ID
            );
        }
    });


    // =========================================================
    // AFTER UPDATE REDEMPTION
    // =========================================================

    this.after('UPDATE', 'Redemptions', async (redemption) => {

        if (redemption.customer_ID) {

            await calculateCustomer(
                redemption.customer_ID
            );
        }
    });


    // =========================================================
    // AFTER DELETE REDEMPTION
    // =========================================================

    this.after('DELETE', 'Redemptions', async (redemption) => {

        if (redemption.customer_ID) {

            await calculateCustomer(
                redemption.customer_ID
            );
        }
    });

});