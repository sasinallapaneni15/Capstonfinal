sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
    "use strict";

    return Controller.extend(
        "loyalty.ui.loyaltyui.controller.Dashboard",
        {

            onInit: function () {

                var oModel = new JSONModel({
                    totalCustomers: 0,
                    activeCustomers: 0,
                    totalPoints: 0,
                    recentActivities: []
                });

                this.getView().setModel(oModel);

                this.loadDashboardData();
            },


            loadDashboardData: async function () {

                try {

                    var oModel = this.getView().getModel();

                    var oCustomerResponse =
                        await fetch("/loyalty/Customers");

                    var oCustomerData =
                        await oCustomerResponse.json();

                    var aCustomers =
                        oCustomerData.value || [];

                    var iTotalCustomers =
                        aCustomers.length;

                    var iActiveCustomers =
                        aCustomers.filter(function (customer) {
                            return Number(customer.totalPoints || 0) > 0;
                        }).length;

                    var iTotalPoints =
                        aCustomers.reduce(function (total, customer) {
                            return total +
                                Number(customer.totalPoints || 0);
                        }, 0);


                    oModel.setProperty(
                        "/totalCustomers",
                        iTotalCustomers
                    );

                    oModel.setProperty(
                        "/activeCustomers",
                        iActiveCustomers
                    );

                    oModel.setProperty(
                        "/totalPoints",
                        iTotalPoints
                    );


                    var oTransactionResponse =
                        await fetch("/loyalty/Transactions?$expand=customer");

                    var oTransactionData =
                        await oTransactionResponse.json();

                    var aTransactions =
                        oTransactionData.value || [];


                    var aRecentActivities =
                        aTransactions
                            .slice(-5)
                            .reverse()
                            .map(function (transaction) {

                                return {
                                    customerName:
                                        transaction.customer?.name ||
                                        "Customer",

                                    description:
                                        transaction.channel ||
                                        "Purchase",

                                    points:
                                        "+" +
                                        Number(
                                            transaction.pointsEarned || 0
                                        ) +
                                        " Points"
                                };

                            });


                    oModel.setProperty(
                        "/recentActivities",
                        aRecentActivities
                    );

                } catch (error) {

                    console.error(
                        "Dashboard loading error:",
                        error
                    );

                }

            },


            onOpenCustomers: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("customers");

            },


            onOpenTransactions: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("transactions");

            },


            onOpenRedemptions: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("redemptions");

            },


            onNewCustomer: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("customers");

            },


            onRecordTransaction: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("transactions");

            },


            onRedeemReward: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("redemptions");

            }

        }
    );
});