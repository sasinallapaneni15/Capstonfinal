sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/Input",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Select",
    "sap/m/VBox",
    "sap/ui/core/Item"
], function (
    Controller,
    JSONModel,
    MessageToast,
    MessageBox,
    Dialog,
    Button,
    Input,
    Label,
    Text,
    Select,
    VBox,
    Item
) {

    "use strict";

    return Controller.extend(
        "loyalty.ui.loyaltyui.controller.Dashboard",
        {

            // =====================================================
            // INITIALIZATION
            // =====================================================

            onInit: function () {

                var oDashboardModel =
                    new JSONModel({

                        totalCustomers: 0,

                        activeCustomers: 0,

                        totalPoints: 0,

                        recentActivities: [],

                        customers: []

                    });


                this.getView().setModel(
                    oDashboardModel
                );


                this._loadDashboard();

            },


            // =====================================================
            // LOAD DASHBOARD DATA
            // =====================================================

            _loadDashboard: async function () {

                try {

                    var oODataModel =
                        this.getOwnerComponent()
                            .getModel();


                    if (!oODataModel) {

                        throw new Error(
                            "OData model is not available."
                        );

                    }


                    // -------------------------------------------------
                    // CUSTOMERS
                    // -------------------------------------------------

                    var oCustomerBinding =
                        oODataModel.bindList(
                            "/Customers"
                        );


                    var aCustomerContexts =
                        await oCustomerBinding.requestContexts(
                            0,
                            1000
                        );


                    var aCustomers =
                        aCustomerContexts.map(
                            function (oContext) {

                                return oContext.getObject();

                            }
                        );


                    // -------------------------------------------------
                    // TOTAL CUSTOMERS
                    // -------------------------------------------------

                    var iTotalCustomers =
                        aCustomers.length;


                    // -------------------------------------------------
                    // ACTIVE CUSTOMERS
                    // Customers having points > 0
                    // -------------------------------------------------

                    var iActiveCustomers =
                        aCustomers.filter(
                            function (oCustomer) {

                                return Number(
                                    oCustomer.totalPoints || 0
                                ) > 0;

                            }
                        ).length;


                    // -------------------------------------------------
                    // TOTAL AVAILABLE POINTS
                    // -------------------------------------------------

                    var iTotalPoints =
                        aCustomers.reduce(
                            function (
                                iTotal,
                                oCustomer
                            ) {

                                return iTotal +
                                    Number(
                                        oCustomer.totalPoints || 0
                                    );

                            },
                            0
                        );


                    // -------------------------------------------------
                    // UPDATE DASHBOARD
                    // -------------------------------------------------

                    var oModel =
                        this.getView().getModel();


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


                    oModel.setProperty(
                        "/customers",
                        aCustomers
                    );


                    // -------------------------------------------------
                    // LOAD RECENT TRANSACTIONS
                    // -------------------------------------------------

                    try {

                        var oTransactionBinding =
                            oODataModel.bindList(
                                "/Transactions",
                                null,
                                null,
                                null,
                                {
                                    "$expand": "customer"
                                }
                            );


                        var aTransactionContexts =
                            await oTransactionBinding
                                .requestContexts(
                                    0,
                                    1000
                                );


                        var aTransactions =
                            aTransactionContexts.map(
                                function (oContext) {

                                    return oContext.getObject();

                                }
                            );


                        aTransactions.sort(
                            function (a, b) {

                                var aDate =
                                    new Date(
                                        a.txnDate || 0
                                    );

                                var bDate =
                                    new Date(
                                        b.txnDate || 0
                                    );


                                return bDate - aDate;

                            }
                        );


                        var aRecentActivities =
                            aTransactions
                                .slice(0, 5)
                                .map(
                                    function (oTransaction) {

                                        var oCustomer =
                                            oTransaction.customer ||
                                            {};

                                        return {

                                            customerName:
                                                oCustomer.name ||
                                                "Customer",

                                            description:
                                                oTransaction.channel ||
                                                "Purchase",

                                            points:
                                                Number(
                                                    oTransaction.pointsEarned ||
                                                    0
                                                )

                                        };

                                    }
                                );


                        oModel.setProperty(
                            "/recentActivities",
                            aRecentActivities
                        );


                    } catch (oTransactionError) {

                        console.error(
                            "Transaction loading error:",
                            oTransactionError
                        );


                        oModel.setProperty(
                            "/recentActivities",
                            []
                        );

                    }


                } catch (oError) {

                    console.error(
                        "Dashboard loading error:",
                        oError
                    );


                    MessageBox.error(
                        oError.message ||
                        "Unable to load dashboard data."
                    );

                }

            },


            // =====================================================
            // REFRESH DASHBOARD
            // =====================================================

            onRefresh: function () {

                this._loadDashboard();

                MessageToast.show(
                    "Dashboard refreshed"
                );

            },


            // =====================================================
            // OPEN CUSTOMERS
            // =====================================================

            onOpenCustomers: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("customers");

            },


            // =====================================================
            // OPEN TRANSACTIONS
            // =====================================================

            onOpenTransactions: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("transactions");

            },


            // =====================================================
            // OPEN REDEMPTIONS
            // =====================================================

            onOpenRedemptions: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("redemptions");

            },


            // =====================================================
            // NEW CUSTOMER
            // =====================================================

            onNewCustomer: function () {

                var oNameInput =
                    new Input({

                        width: "100%",

                        placeholder:
                            "Enter customer name"

                    });


                var oEmailInput =
                    new Input({

                        width: "100%",

                        type: "Email",

                        placeholder:
                            "Enter email address"

                    });


                var oContent =
                    new VBox({

                        width: "100%",

                        items: [

                            new Label({

                                text:
                                    "Customer Name",

                                required:
                                    true

                            }),

                            oNameInput,


                            new Label({

                                text:
                                    "Email",

                                required:
                                    true

                            }),

                            oEmailInput

                        ]

                    });


                oContent.addStyleClass(
                    "sapUiMediumMargin"
                );


                var oDialog =
                    new Dialog({

                        title:
                            "New Customer",

                        
                        contentWidth:
                            "600px",

                        contentHeight:
                            "360px",

                        stretchOnPhone:
                            true,

                        content:
                            oContent,

                        beginButton:
                            new Button({

                                text:
                                    "Create",

                                type:
                                    "Emphasized",

                                press:
                                    async function () {

                                        var sName =
                                            oNameInput
                                                .getValue()
                                                .trim();


                                        var sEmail =
                                            oEmailInput
                                                .getValue()
                                                .trim();


                                        if (!sName) {

                                            MessageBox.error(
                                                "Please enter the customer name."
                                            );

                                            return;

                                        }


                                        if (!sEmail) {

                                            MessageBox.error(
                                                "Please enter the email address."
                                            );

                                            return;

                                        }


                                        if (
                                            !sEmail.includes("@")
                                        ) {

                                            MessageBox.error(
                                                "Please enter a valid email address."
                                            );

                                            return;

                                        }


                                        try {

                                            var oModel =
                                                this.getOwnerComponent()
                                                    .getModel();


                                            var oBinding =
                                                oModel.bindList(
                                                    "/Customers"
                                                );


                                            var oContext =
                                                oBinding.create({

                                                    ID:
                                                        crypto.randomUUID(),

                                                    name:
                                                        sName,

                                                    email:
                                                        sEmail,

                                                    totalPoints:
                                                        0,

                                                    tier:
                                                        "Bronze"

                                                });


                                            await oContext.created();


                                            oDialog.close();


                                            MessageToast.show(
                                                "Customer created successfully."
                                            );


                                            await this
                                                ._loadDashboard();


                                        } catch (oError) {

                                            console.error(
                                                "Customer creation error:",
                                                oError
                                            );


                                            MessageBox.error(
                                                oError.message ||
                                                "Unable to create customer."
                                            );

                                        }

                                    }.bind(this)

                            }),

                        endButton:
                            new Button({

                                text:
                                    "Cancel",

                                press:
                                    function () {

                                        oDialog.close();

                                    }

                            }),

                        afterClose:
                            function () {

                                oDialog.destroy();

                            }

                    });


                oDialog.open();

            },


            // =====================================================
            // RECORD TRANSACTION
            // =====================================================

            onRecordTransaction: async function () {

                try {

                    var oModel =
                        this.getOwnerComponent()
                            .getModel();


                    var oCustomerBinding =
                        oModel.bindList(
                            "/Customers"
                        );


                    var aContexts =
                        await oCustomerBinding
                            .requestContexts(
                                0,
                                1000
                            );


                    var aCustomers =
                        aContexts.map(
                            function (oContext) {

                                return oContext.getObject();

                            }
                        );


                    if (!aCustomers.length) {

                        MessageBox.warning(
                            "Please create a customer first."
                        );

                        return;

                    }


                    // -------------------------------------------------
                    // CUSTOMER SELECT
                    // -------------------------------------------------

                    var oCustomerSelect =
                        new Select({

                            width:
                                "100%",

                            items:
                                aCustomers.map(
                                    function (oCustomer) {

                                        return new Item({

                                            key:
                                                oCustomer.ID,

                                            text:
                                                oCustomer.name

                                        });

                                    }
                                )

                        });


                    // -------------------------------------------------
                    // CHANNEL
                    // -------------------------------------------------

                    var oChannelSelect =
                        new Select({

                            width:
                                "100%",

                            selectedKey:
                                "Store",

                            items: [

                                new Item({
                                    key:
                                        "Store",

                                    text:
                                        "Store"
                                }),

                                new Item({
                                    key:
                                        "Online",

                                    text:
                                        "Online"
                                })

                            ]

                        });


                    // -------------------------------------------------
                    // AMOUNT
                    // -------------------------------------------------

                    var oAmountInput =
                        new Input({

                            width:
                                "100%",

                            type:
                                "Number",

                            placeholder:
                                "Enter purchase amount"

                        });


                    var oPointsText =
                        new Text({

                            text:
                                "Points earned: 0"

                        });


                    oPointsText.addStyleClass(
                        "sapUiSmallMarginTop"
                    );


                    oAmountInput.attachLiveChange(
                        function () {

                            var fAmount =
                                Number(
                                    oAmountInput.getValue()
                                );


                            var iPoints =
                                fAmount > 0
                                    ? Math.floor(
                                        fAmount * 0.05
                                    )
                                    : 0;


                            oPointsText.setText(
                                "Points earned: " +
                                iPoints
                            );

                        }
                    );


                    // -------------------------------------------------
                    // CONTENT
                    // -------------------------------------------------

                    var oContent =
                        new VBox({

                            width:
                                "100%",

                            items: [

                                new Label({

                                    text:
                                        "Customer",

                                    required:
                                        true

                                }),

                                oCustomerSelect,


                                new Label({

                                    text:
                                        "Channel",

                                    required:
                                        true

                                }),

                                oChannelSelect,


                                new Label({

                                    text:
                                        "Amount",

                                    required:
                                        true

                                }),

                                oAmountInput,

                                oPointsText

                            ]

                        });


                    oContent.addStyleClass(
                        "sapUiMediumMargin"
                    );


                    // -------------------------------------------------
                    // DIALOG
                    // -------------------------------------------------

                    var oDialog =
                        new Dialog({

                            title:
                                "Record Transaction",

                            
                            
                            contentWidth:
                                "600px",

                            contentHeight:
                                "430px",

                            stretchOnPhone:
                                true,
                            content:
                                oContent,

                            beginButton:
                                new Button({

                                    text:
                                        "Record",

                                    type:
                                        "Emphasized",

                                    press:
                                        async function () {

                                            var sCustomerId =
                                                oCustomerSelect
                                                    .getSelectedKey();


                                            var sChannel =
                                                oChannelSelect
                                                    .getSelectedKey();


                                            var fAmount =
                                                Number(
                                                    oAmountInput
                                                        .getValue()
                                                );


                                            if (!sCustomerId) {

                                                MessageBox.error(
                                                    "Please select a customer."
                                                );

                                                return;

                                            }


                                            if (
                                                !Number.isFinite(
                                                    fAmount
                                                ) ||
                                                fAmount <= 0
                                            ) {

                                                MessageBox.error(
                                                    "Please enter a valid amount."
                                                );

                                                return;

                                            }


                                            var iPoints =
                                                Math.floor(
                                                    fAmount * 0.05
                                                );


                                            try {

                                                var oTransactionBinding =
                                                    oModel.bindList(
                                                        "/Transactions"
                                                    );


                                                var oTransaction =
                                                    oTransactionBinding.create({

                                                        ID:
                                                            crypto.randomUUID(),

                                                        customer_ID:
                                                            sCustomerId,

                                                        channel:
                                                            sChannel,

                                                        amount:
                                                            fAmount,

                                                        txnDate:
                                                            new Date()
                                                                .toISOString(),

                                                        pointsEarned:
                                                            iPoints

                                                    });


                                                await oTransaction
                                                    .created();


                                                oDialog.close();


                                                MessageToast.show(
                                                    "Transaction recorded. +" +
                                                    iPoints +
                                                    " points."
                                                );


                                                await this
                                                    ._loadDashboard();


                                            } catch (oError) {

                                                console.error(
                                                    "Transaction error:",
                                                    oError
                                                );


                                                MessageBox.error(
                                                    oError.message ||
                                                    "Unable to record transaction."
                                                );

                                            }

                                        }.bind(this)

                                }),

                            endButton:
                                new Button({

                                    text:
                                        "Cancel",

                                    press:
                                        function () {

                                            oDialog.close();

                                        }

                                }),

                            afterClose:
                                function () {

                                    oDialog.destroy();

                                }

                        });


                    oDialog.open();


                } catch (oError) {

                    console.error(
                        "Transaction dialog error:",
                        oError
                    );


                    MessageBox.error(
                        oError.message ||
                        "Unable to open transaction form."
                    );

                }

            },


            // =====================================================
            // REDEEM REWARD
            // =====================================================

            onRedeemReward: async function () {

                try {

                    var oModel =
                        this.getOwnerComponent()
                            .getModel();


                    var oCustomerBinding =
                        oModel.bindList(
                            "/Customers"
                        );


                    var aContexts =
                        await oCustomerBinding
                            .requestContexts(
                                0,
                                1000
                            );


                    var aCustomers =
                        aContexts.map(
                            function (oContext) {

                                return oContext.getObject();

                            }
                        );


                    var aEligibleCustomers =
                        aCustomers.filter(
                            function (oCustomer) {

                                return Number(
                                    oCustomer.totalPoints || 0
                                ) > 0;

                            }
                        );


                    if (!aEligibleCustomers.length) {

                        MessageBox.warning(
                            "No customer has available points."
                        );

                        return;

                    }


                    // -------------------------------------------------
                    // CUSTOMER
                    // -------------------------------------------------

                    var oCustomerSelect =
                        new Select({

                            width:
                                "100%",

                            items:
                                aEligibleCustomers.map(
                                    function (oCustomer) {

                                        return new Item({

                                            key:
                                                oCustomer.ID,

                                            text:
                                                oCustomer.name +
                                                " - " +
                                                Number(
                                                    oCustomer.totalPoints ||
                                                    0
                                                ) +
                                                " points"

                                        });

                                    }
                                )

                        });


                    // -------------------------------------------------
                    // POINTS
                    // -------------------------------------------------

                    var oPointsInput =
                        new Input({

                            width:
                                "100%",

                            type:
                                "Number",

                            placeholder:
                                "Enter points"

                        });


                    // -------------------------------------------------
                    // REMARKS
                    // -------------------------------------------------

                    var oRemarksInput =
                        new Input({

                            width:
                                "100%",

                            placeholder:
                                "Example: Discount Coupon"

                        });


                    // -------------------------------------------------
                    // AVAILABLE POINTS
                    // -------------------------------------------------

                    var oAvailableText =
                        new Text({

                            text:
                                "Available points: " +
                                Number(
                                    aEligibleCustomers[0]
                                        .totalPoints || 0
                                )

                        });


                    oAvailableText.addStyleClass(
                        "sapUiSmallMarginTop"
                    );


                    oCustomerSelect.attachChange(
                        function () {

                            var sId =
                                oCustomerSelect
                                    .getSelectedKey();


                            var oCustomer =
                                aEligibleCustomers.find(
                                    function (customer) {

                                        return customer.ID ===
                                            sId;

                                    }
                                );


                            if (oCustomer) {

                                oAvailableText.setText(
                                    "Available points: " +
                                    Number(
                                        oCustomer.totalPoints ||
                                        0
                                    )
                                );

                            }

                        }
                    );


                    // -------------------------------------------------
                    // CONTENT
                    // -------------------------------------------------

                    var oContent =
                        new VBox({

                            width:
                                "100%",

                            items: [

                                new Label({

                                    text:
                                        "Customer",

                                    required:
                                        true

                                }),

                                oCustomerSelect,

                                oAvailableText,


                                new Label({

                                    text:
                                        "Points to Redeem",

                                    required:
                                        true

                                }),

                                oPointsInput,


                                new Label({

                                    text:
                                        "Reward / Remarks"

                                }),

                                oRemarksInput

                            ]

                        });


                    oContent.addStyleClass(
                        "sapUiMediumMargin"
                    );


                    // -------------------------------------------------
                    // DIALOG
                    // -------------------------------------------------

                    var oDialog =
                        new Dialog({

                            title:
                                "Redeem Reward",

                            contentWidth:
                                "600px",

                            contentHeight:
                                "430px",

                            stretchOnPhone:
                                true,
                                
                            content:
                                oContent,

                            beginButton:
                                new Button({

                                    text:
                                        "Redeem",

                                    type:
                                        "Emphasized",

                                    press:
                                        async function () {

                                            var sCustomerId =
                                                oCustomerSelect
                                                    .getSelectedKey();


                                            var iPoints =
                                                Number(
                                                    oPointsInput
                                                        .getValue()
                                                );


                                            var sRemarks =
                                                oRemarksInput
                                                    .getValue()
                                                    .trim();


                                            var oCustomer =
                                                aEligibleCustomers.find(
                                                    function (customer) {

                                                        return customer.ID ===
                                                            sCustomerId;

                                                    }
                                                );


                                            if (!oCustomer) {

                                                MessageBox.error(
                                                    "Please select a customer."
                                                );

                                                return;

                                            }


                                            if (
                                                !Number.isInteger(
                                                    iPoints
                                                ) ||
                                                iPoints <= 0
                                            ) {

                                                MessageBox.error(
                                                    "Enter a valid whole number of points."
                                                );

                                                return;

                                            }


                                            var iAvailable =
                                                Number(
                                                    oCustomer.totalPoints ||
                                                    0
                                                );


                                            if (
                                                iPoints >
                                                iAvailable
                                            ) {

                                                MessageBox.error(
                                                    "Insufficient points. Available: " +
                                                    iAvailable
                                                );

                                                return;

                                            }


                                            try {

                                                var oRedemptionBinding =
                                                    oModel.bindList(
                                                        "/Redemptions"
                                                    );


                                                var oRedemption =
                                                    oRedemptionBinding.create({

                                                        ID:
                                                            crypto.randomUUID(),

                                                        customer_ID:
                                                            sCustomerId,

                                                        pointsUsed:
                                                            iPoints,

                                                        redeemDate:
                                                            new Date()
                                                                .toISOString(),

                                                        remarks:
                                                            sRemarks ||
                                                            "Reward Redemption"

                                                    });


                                                await oRedemption
                                                    .created();


                                                oDialog.close();


                                                MessageToast.show(
                                                    "Reward redeemed successfully."
                                                );


                                                await this
                                                    ._loadDashboard();


                                            } catch (oError) {

                                                console.error(
                                                    "Redemption error:",
                                                    oError
                                                );


                                                MessageBox.error(
                                                    oError.message ||
                                                    "Unable to redeem reward."
                                                );

                                            }

                                        }.bind(this)

                                }),

                            endButton:
                                new Button({

                                    text:
                                        "Cancel",

                                    press:
                                        function () {

                                            oDialog.close();

                                        }

                                }),

                            afterClose:
                                function () {

                                    oDialog.destroy();

                                }

                        });


                    oDialog.open();


                } catch (oError) {

                    console.error(
                        "Redemption dialog error:",
                        oError
                    );


                    MessageBox.error(
                        oError.message ||
                        "Unable to open redemption form."
                    );

                }

            }

        }
    );

});