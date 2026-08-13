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
        "loyalty.ui.loyaltyui.controller.Redemptions",
        {

            // =====================================================
            // INIT
            // =====================================================

            onInit: function () {

                var oRedemptionModel = new JSONModel({

                    redemptions: [],

                    summary: {
                        totalRedemptions: 0,
                        totalPointsUsed: 0,
                        customersRedeeming: 0
                    }

                });

                // IMPORTANT:
                // Use a named model because the XML uses
                // redemption>/summary/...

                this.getView().setModel(
                    oRedemptionModel,
                    "redemption"
                );

                this._loadRedemptions();
            },


            // =====================================================
            // LOAD REDEMPTIONS
            // =====================================================

            _loadRedemptions: async function () {

                try {

                    var oODataModel =
                        this.getOwnerComponent().getModel();


                    // ---------------------------------------------
                    // CHECK ODATA MODEL
                    // ---------------------------------------------

                    if (!oODataModel) {

                        MessageBox.error(
                            "OData model is not available."
                        );

                        return;
                    }


                    // ---------------------------------------------
                    // LOAD REDEMPTIONS
                    // ---------------------------------------------

                    var oRedemptionBinding =
                        oODataModel.bindList(
                            "/Redemptions"
                        );


                    // ---------------------------------------------
                    // LOAD CUSTOMERS
                    // ---------------------------------------------

                    var oCustomerBinding =
                        oODataModel.bindList(
                            "/Customers"
                        );


                    // ---------------------------------------------
                    // LOAD BOTH
                    // ---------------------------------------------

                    var aResults =
                        await Promise.all([

                            oRedemptionBinding.requestContexts(
                                0,
                                1000
                            ),

                            oCustomerBinding.requestContexts(
                                0,
                                1000
                            )

                        ]);


                    var aRedemptionContexts =
                        aResults[0];

                    var aCustomerContexts =
                        aResults[1];


                    // =================================================
                    // CONVERT TO OBJECTS
                    // =================================================

                    var aRedemptionData =
                        aRedemptionContexts.map(
                            function (oContext) {

                                return oContext.getObject();

                            }
                        );


                    var aCustomerData =
                        aCustomerContexts.map(
                            function (oContext) {

                                return oContext.getObject();

                            }
                        );


                    // =================================================
                    // CUSTOMER LOOKUP
                    // =================================================

                    var oCustomerMap = {};


                    aCustomerData.forEach(
                        function (oCustomer) {

                            if (
                                oCustomer.ID !== undefined &&
                                oCustomer.ID !== null
                            ) {

                                oCustomerMap[
                                    String(oCustomer.ID)
                                ] = oCustomer;

                            }

                        }
                    );


                    // =================================================
                    // SUMMARY VARIABLES
                    // =================================================

                    var aRedemptions = [];

                    var iTotalPointsUsed = 0;

                    var oCustomersRedeeming = {};


                    // =================================================
                    // PROCESS REDEMPTIONS
                    // =================================================

                    aRedemptionData.forEach(
                        function (oRedemption) {

                            // -----------------------------------------
                            // CUSTOMER ID
                            // -----------------------------------------

                            var sCustomerId =
                                oRedemption.customer_ID ||
                                oRedemption.customerId ||
                                oRedemption.customerID ||
                                oRedemption.customer;


                            if (
                                sCustomerId !== undefined &&
                                sCustomerId !== null
                            ) {

                                sCustomerId =
                                    String(sCustomerId);

                            } else {

                                sCustomerId = "";

                            }


                            // -----------------------------------------
                            // FIND CUSTOMER
                            // -----------------------------------------

                            var oCustomer =
                                oCustomerMap[sCustomerId] || {};


                            // -----------------------------------------
                            // POINTS USED
                            // -----------------------------------------

                            var iPointsUsed =
                                Number(
                                    oRedemption.pointsUsed
                                );


                            if (isNaN(iPointsUsed)) {

                                iPointsUsed = 0;

                            }


                            // Add points to total

                            iTotalPointsUsed =
                                iTotalPointsUsed +
                                iPointsUsed;


                            // -----------------------------------------
                            // UNIQUE CUSTOMERS
                            // -----------------------------------------

                            if (
                                sCustomerId !== "" &&
                                sCustomerId !== "undefined" &&
                                sCustomerId !== "null"
                            ) {

                                oCustomersRedeeming[
                                    sCustomerId
                                ] = true;

                            }


                            // -----------------------------------------
                            // FORMAT DATE
                            // -----------------------------------------

                            var sFormattedDate = "";


                            if (oRedemption.redeemDate) {

                                var oDate =
                                    new Date(
                                        oRedemption.redeemDate
                                    );


                                if (
                                    !isNaN(
                                        oDate.getTime()
                                    )
                                ) {

                                    sFormattedDate =
                                        oDate.toLocaleDateString(
                                            "en-IN",
                                            {
                                                day: "2-digit",
                                                month: "short",
                                                year: "numeric"
                                            }
                                        );

                                } else {

                                    sFormattedDate =
                                        String(
                                            oRedemption.redeemDate
                                        );

                                }

                            }


                            // -----------------------------------------
                            // CUSTOMER NAME
                            // -----------------------------------------

                            var sCustomerName =
                                oCustomer.name ||
                                "Unknown Customer";


                            // -----------------------------------------
                            // CUSTOMER EMAIL
                            // -----------------------------------------

                            var sCustomerEmail =
                                oCustomer.email ||
                                "";


                            // -----------------------------------------
                            // REMARKS
                            // -----------------------------------------

                            var sRemarks =
                                oRedemption.remarks ||
                                "No remarks";


                            // -----------------------------------------
                            // ADD REDEMPTION
                            // -----------------------------------------

                            aRedemptions.push({

                                ID:
                                    oRedemption.ID,

                                customerID:
                                    sCustomerId,

                                customerName:
                                    sCustomerName,

                                customerEmail:
                                    sCustomerEmail,

                                pointsUsed:
                                    iPointsUsed,

                                redeemDate:
                                    sFormattedDate,

                                remarks:
                                    sRemarks

                            });

                        }
                    );


                    // =================================================
                    // SORT
                    // =================================================

                    aRedemptions.sort(
                        function (a, b) {

                            return String(
                                b.ID || ""
                            ).localeCompare(
                                String(
                                    a.ID || ""
                                )
                            );

                        }
                    );


                    // =================================================
                    // UNIQUE CUSTOMERS COUNT
                    // =================================================

                    var iCustomersRedeeming =
                        Object.keys(
                            oCustomersRedeeming
                        ).length;


                    // =================================================
                    // GET JSON MODEL
                    // =================================================

                    var oModel =
                        this.getView().getModel(
                            "redemption"
                        );


                    // =================================================
                    // UPDATE REDEMPTIONS
                    // =================================================

                    oModel.setProperty(
                        "/redemptions",
                        aRedemptions
                    );


                    // =================================================
                    // UPDATE SUMMARY
                    // =================================================

                    oModel.setProperty(
                        "/summary",
                        {

                            totalRedemptions:
                                aRedemptions.length,

                            totalPointsUsed:
                                iTotalPointsUsed,

                            customersRedeeming:
                                iCustomersRedeeming

                        }
                    );


                    // =================================================
                    // REFRESH MODEL
                    // =================================================

                    oModel.refresh(true);


                    // =================================================
                    // DEBUG
                    // =================================================

                    console.log(
                        "========== REDEMPTION SUMMARY =========="
                    );

                    console.log(
                        "Total Redemptions:",
                        aRedemptions.length
                    );

                    console.log(
                        "Total Points Used:",
                        iTotalPointsUsed
                    );

                    console.log(
                        "Customers Redeeming:",
                        iCustomersRedeeming
                    );

                    console.log(
                        "========================================"
                    );

                } catch (oError) {

                    console.error(
                        "Error loading redemption data:",
                        oError
                    );


                    MessageBox.error(
                        "Unable to load redemption data."
                    );

                }

            },


            // =====================================================
            // REFRESH
            // =====================================================

            onRefresh: function () {

                this._loadRedemptions();

                MessageToast.show(
                    "Redemption data refreshed"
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