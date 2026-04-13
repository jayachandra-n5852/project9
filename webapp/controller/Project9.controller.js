sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment"
], function (Controller, JSONModel, MessageBox, MessageToast, Fragment) {
    "use strict";

    return Controller.extend("com.myorg.project9.controller.Project9", {
        onInit: function () {
            // Dummy Data Initialization
            var oData = {
                Products: [
                    { ID: "P001", Name: "Laptop", Category: "Electronics", Price: 1200 },
                    { ID: "P002", Name: "iPhone", Category: "Mobile", Price: 999 },
                    { ID: "P003", Name: "Monitor", Category: "Accessories", Price: 300 }
                ],
                NewProduct: {}
            };
            var oModel = new JSONModel(oData);
            this.getView().setModel(oModel);
        },

        // --- CREATE ---
        onOpenAddDialog: function () {
            this.getView().getModel().setProperty("/NewProduct", {});
            if (!this._pDialog) {
                this._pDialog = Fragment.load({
                    id: this.getView().getId(),
                    name: "com.myorg.project9.view.fragments.AddProduct",
                    controller: this
                }).then(function (oDialog) {
                    this.getView().addDependent(oDialog);
                    return oDialog;
                }.bind(this));
            }
            this._pDialog.then(function (oDialog) {
                oDialog.open();
            });
        },

        onSaveProduct: function () {
            var oModel = this.getView().getModel();
            var aProducts = oModel.getProperty("/Products");
            var oNew = Object.assign({}, oModel.getProperty("/NewProduct"));

            aProducts.push(oNew);
            oModel.setProperty("/Products", aProducts);
            this.byId("idAddDialog").close();
            MessageToast.show("Product Added Successfully");
        },

        // --- UPDATE ---
        onEdit: function () {
            var oTable = this.byId("idProductsTable");
            var oSelectedItem = oTable.getSelectedItem();
            if (!oSelectedItem) {
                MessageToast.show("Please select a row to update.");
                return;
            }
            // Implementation typically opens a dialog bound to that context
            MessageToast.show("Edit mode triggered for: " + oSelectedItem.getBindingContext().getProperty("Name"));
        },

        // --- DELETE ---
        onDelete: function () {
            var oTable = this.byId("idProductsTable");
            var oSelectedItem = oTable.getSelectedItem();

            if (!oSelectedItem) {
                MessageToast.show("Please select an item to delete.");
                return;
            }

            var sPath = oSelectedItem.getBindingContextPath();
            var iIndex = parseInt(sPath.split("/").pop());
            var oModel = this.getView().getModel();
            var aData = oModel.getProperty("/Products");

            MessageBox.confirm("Are you sure you want to delete this item?", {
                onClose: function (oAction) {
                    if (oAction === "OK") {
                        aData.splice(iIndex, 1);
                        oModel.setProperty("/Products", aData);
                        oTable.removeSelections();
                        MessageToast.show("Item Deleted");
                    }
                }
            });
        },

        onCloseDialog: function () {
            this.byId("idAddDialog").close();
        }
    });
});