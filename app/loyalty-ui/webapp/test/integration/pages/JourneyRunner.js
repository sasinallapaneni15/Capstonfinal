sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"loyalty/ui/loyaltyui/test/integration/pages/CustomersList.gen",
	"loyalty/ui/loyaltyui/test/integration/pages/CustomersObjectPage.gen",
	"loyalty/ui/loyaltyui/test/integration/pages/TransactionsObjectPage.gen"
], function (JourneyRunner, CustomersListGenerated, CustomersObjectPageGenerated, TransactionsObjectPageGenerated) {
    'use strict';

    const runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('loyalty/ui/loyaltyui') + '/test/flp.html#app-preview',
        pages: {
			onTheCustomersListGenerated: CustomersListGenerated,
			onTheCustomersObjectPageGenerated: CustomersObjectPageGenerated,
			onTheTransactionsObjectPageGenerated: TransactionsObjectPageGenerated
        },
        async: true
    });

    return runner;
});

