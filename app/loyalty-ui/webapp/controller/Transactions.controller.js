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
        "loyalty.ui.loyaltyui.controller.Transactions",
        {

            // =====================================================
            // INITIALIZATION
            // =====================================================

            onInit: function () {

                var oTransactionModel = new JSONModel({

                    transactions: [],

                    summary: {

                        totalTransactions: 0,

                        totalAmount: "0.00",

                        totalPoints: 0

                    }

                });

                /*
                 * This JSON model is used by Transactions.view.xml
                 * for both the table and summary cards.
                 */

                this.getView().setModel(
                    oTransactionModel
                );

                this._loadTransactions();
            },


            // =====================================================
            // LOAD TRANSACTIONS
            // =====================================================

            _loadTransactions: async function () {

                try {

                    /*
                     * Get the real OData V4 model from Component.
                     */

                    var oODataModel =
                        this.getOwnerComponent().getModel();


                    if (!oODataModel) {

                        MessageBox.error(
                            "OData model is not available."
                        );

                        return;
                    }


                    /*
                     * Read Transactions from backend.
                     */

                    var oListBinding =
                        oODataModel.bindList(
                            "/Transactions",
                            null,
                            null,
                            null,
                            {
                                "$expand": "customer"
                            }
                        );


                    var aContexts =
                        await oListBinding.requestContexts(
                            0,
                            1000
                        );


                    // =================================================
                    // VARIABLES
                    // =================================================

                    var aTransactions = [];

                    var totalAmount = 0;

                    var totalPoints = 0;


                    // =================================================
                    // PROCESS TRANSACTIONS
                    // =================================================

                    for (
                        var i = 0;
                        i < aContexts.length;
                        i++
                    ) {

                        var oTransaction =
                            aContexts[i].getObject();


                        var oCustomer =
                            oTransaction.customer || {};


                        // ---------------------------------------------
                        // AMOUNT
                        // ---------------------------------------------

                        var amount =
                            Number(
                                oTransaction.amount || 0
                            );


                        // ---------------------------------------------
                        // POINTS
                        // ---------------------------------------------

                        var points =
                            Number(
                                oTransaction.pointsEarned || 0
                            );


                        // ---------------------------------------------
                        // ADD TO TOTALS
                        // ---------------------------------------------

                        totalAmount =
                            totalAmount + amount;


                        totalPoints =
                            totalPoints + points;


                        // =================================================
                        // FORMAT DATE
                        // =================================================

                        var formattedDate = "";


                        if (oTransaction.txnDate) {

                            var oDate =
                                new Date(
                                    oTransaction.txnDate
                                );


                            if (!isNaN(oDate.getTime())) {

                                formattedDate =
                                    oDate.toLocaleDateString(
                                        "en-IN",
                                        {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric"
                                        }
                                    );

                            } else {

                                formattedDate =
                                    oTransaction.txnDate;

                            }

                        }


                        // =================================================
                        // ADD TRANSACTION TO TABLE MODEL
                        // =================================================

                        aTransactions.push({

                            ID:
                                oTransaction.ID,

                            customerName:
                                oCustomer.name ||
                                "Unknown Customer",

                            customerEmail:
                                oCustomer.email ||
                                "",

                            channel:
                                oTransaction.channel ||
                                "N/A",

                            amount:
                                amount.toFixed(2),

                            txnDate:
                                formattedDate,

                            pointsEarned:
                                points

                        });

                    }


                    // =================================================
                    // SORT
                    // Latest transaction first
                    // =================================================

                    aTransactions.sort(
                        function (a, b) {

                            return String(b.ID)
                                .localeCompare(
                                    String(a.ID)
                                );

                        }
                    );


                    // =================================================
                    // GET JSON MODEL
                    // =================================================

                    var oModel =
                        this.getView().getModel();


                    // =================================================
                    // UPDATE TRANSACTION TABLE
                    // =================================================

                    oModel.setProperty(
                        "/transactions",
                        aTransactions
                    );


                    // =================================================
                    // UPDATE SUMMARY CARDS
                    // =================================================

                    oModel.setProperty(
                        "/summary",
                        {

                            totalTransactions:
                                aTransactions.length,

                            totalAmount:
                                totalAmount.toFixed(2),

                            totalPoints:
                                totalPoints

                        }
                    );


                    // =================================================
                    // DEBUG
                    // =================================================

                    console.log(
                        "Total Transactions:",
                        aTransactions.length
                    );

                    console.log(
                        "Total Purchase Amount:",
                        totalAmount.toFixed(2)
                    );

                    console.log(
                        "Total Points:",
                        totalPoints
                    );


                } catch (oError) {

                    console.error(
                        "Error loading transactions:",
                        oError
                    );


                    MessageBox.error(
                        "Unable to load transactions."
                    );

                }

            },


            // =====================================================
            // REFRESH
            // =====================================================

            onRefresh: function () {

                var oODataModel =
                    this.getOwnerComponent().getModel();


                if (oODataModel) {

                    /*
                     * Request fresh data from backend.
                     */

                    oODataModel.refresh();

                }


                /*
                 * Recalculate summary and reload table.
                 */

                this._loadTransactions();


                MessageToast.show(
                    "Transactions refreshed"
                );

            },


            // =====================================================
            // BACK TO DASHBOARD
            // =====================================================

            onBackToDashboard: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("dashboard");

            }

        }
    );

});