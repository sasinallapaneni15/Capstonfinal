sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (
    Controller,
    JSONModel,
    MessageToast,
    MessageBox
) {

    "use strict";

    return Controller.extend(
        "loyalty.ui.loyaltyui.controller.Customers",
        {

            // =========================================
            // INIT
            // =========================================

            onInit: function () {

                var oView = this.getView();

                /*
                 * Local model used only for the
                 * dashboard summary values.
                 */

                var oSummaryModel = new JSONModel({
                    customerCount: 0,
                    activeCustomerCount: 0,
                    pointsCount: 0
                });

                oView.setModel(
                    oSummaryModel,
                    "summary"
                );

                this._loadCustomerSummary();
            },


            // =========================================
            // LOAD CUSTOMER SUMMARY
            // =========================================

            _loadCustomerSummary: function () {

                var oModel = this.getView().getModel();

                if (!oModel) {
                    return;
                }

                var oListBinding =
                    oModel.bindList("/Customers");

                oListBinding.requestContexts(
                    0,
                    1000
                ).then(function (aContexts) {

                    var iCustomerCount =
                        aContexts.length;

                    var iActiveCustomers = 0;

                    var iTotalPoints = 0;


                    aContexts.forEach(
                        function (oContext) {

                            var oCustomer =
                                oContext.getObject();

                            var iPoints =
                                Number(
                                    oCustomer.totalPoints || 0
                                );


                            iTotalPoints =
                                iTotalPoints + iPoints;


                            if (iPoints > 0) {
                                iActiveCustomers++;
                            }

                        }
                    );


                    var oSummaryModel =
                        this.getView()
                            .getModel("summary");


                    oSummaryModel.setData({

                        customerCount:
                            iCustomerCount,

                        activeCustomerCount:
                            iActiveCustomers,

                        pointsCount:
                            iTotalPoints

                    });

                }.bind(this))

                .catch(function (oError) {

                    console.error(
                        "Unable to load customer summary:",
                        oError
                    );

                });

            },


            // =========================================
            // REFRESH
            // =========================================

            onRefresh: function () {

                var oModel =
                    this.getView().getModel();

                if (oModel) {

                    oModel.refresh();

                    this._loadCustomerSummary();

                    MessageToast.show(
                        "Customer data refreshed"
                    );

                }

            },


            // =========================================
            // BACK TO DASHBOARD
            // =========================================

            onBackToDashboard: function () {

                var oRouter =
                    this.getOwnerComponent()
                        .getRouter();

                oRouter.navTo("dashboard");

            },


            // =========================================
            // CUSTOMER PRESS
            // =========================================

            onCustomerPress: function (oEvent) {

                var oItem =
                    oEvent.getSource();

                var oContext =
                    oItem.getBindingContext();

                if (!oContext) {
                    return;
                }

                var oCustomer =
                    oContext.getObject();


                MessageBox.information(

                    "Customer: " +
                    oCustomer.name +
                    "\n\n" +

                    "Email: " +
                    oCustomer.email +
                    "\n\n" +

                    "Loyalty Tier: " +
                    oCustomer.tier +
                    "\n\n" +

                    "Total Points: " +
                    oCustomer.totalPoints,

                    {
                        title: "Customer Details"
                    }

                );

            }

        }
    );

});