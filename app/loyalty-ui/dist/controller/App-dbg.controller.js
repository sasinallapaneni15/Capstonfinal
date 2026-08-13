sap.ui.define([
    "sap/ui/core/mvc/Controller"
], function (Controller) {
    "use strict";

    return Controller.extend(
        "loyalty.ui.loyaltyui.controller.App",
        {

            onInit: function () {

                var oRouter =
                    this.getOwnerComponent().getRouter();

                oRouter.initialize();

            },


            onNavigationSelect: function (oEvent) {

                var sKey =
                    oEvent.getParameter("item").getKey();

                var oRouter =
                    this.getOwnerComponent().getRouter();

                if (sKey === "dashboard") {

                    oRouter.navTo("dashboard");

                } else if (sKey === "customers") {

                    oRouter.navTo("customers");

                } else if (sKey === "transactions") {

                    oRouter.navTo("transactions");

                } else if (sKey === "redemptions") {

                    oRouter.navTo("redemptions");

                }

            }

        }
    );
});