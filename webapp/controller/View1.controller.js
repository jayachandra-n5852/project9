sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, JSONModel, MessageBox, MessageToast, Fragment, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("project9.controller.View1", {
        onInit: function () {
            // Updated dummy data with 10 products
            var oData = {
                Products: [
                    { ID: "101", Name: "Laptop", Category: "Electronics", Price: 55000 },
                    { ID: "102", Name: "Mouse", Category: "Accessories", Price: 800 },
                    { ID: "103", Name: "Keyboard", Category: "Accessories", Price: 1500 },
                    { ID: "104", Name: "Monitor", Category: "Electronics", Price: 12000 },
                    { ID: "105", Name: "Headphones", Category: "Audio", Price: 3500 },
                    { ID: "106", Name: "Webcam", Category: "Accessories", Price: 4500 },
                    { ID: "107", Name: "USB Hub", Category: "Accessories", Price: 1200 },
                    { ID: "108", Name: "Printer", Category: "Hardware", Price: 9000 },
                    { ID: "109", Name: "Scanner", Category: "Hardware", Price: 7500 },
                    { ID: "110", Name: "Tablet", Category: "Electronics", Price: 25000 }
                ],
                NewProduct: {},
                isEdit: false
            };
            var oModel = new JSONModel(oData);
            this.getView().setModel(oModel, "localModel");
        },

        // --- SEARCH/FILTER ---
        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue");
            var aFilter = [];
            if (sQuery && sQuery.length > 0) {
                aFilter.push(new Filter("Name", FilterOperator.Contains, sQuery));
            }
            var oBinding = this.byId("idProductsTable").getBinding("items");
            oBinding.filter(aFilter);
        },

        // --- CREATE (Renamed function for Create Button) ---
        onOpenAddDialog: function () {
            var oModel = this.getView().getModel("localModel");
            oModel.setProperty("/isEdit", false);
            oModel.setProperty("/NewProduct", {}); // Clear inputs
            this._openFragment();
        },

        // --- UPDATE (Fixed Edit logic) ---
        onEdit: function () {
            var oTable = this.byId("idProductsTable");
            var oSelectedItem = oTable.getSelectedItem();
            if (!oSelectedItem) {
                MessageToast.show("Please select a row to Update");
                return;
            }
            // Get data from the selected row using the localModel context
            var oData = oSelectedItem.getBindingContext("localModel").getObject();
            var oModel = this.getView().getModel("localModel");
            
            oModel.setProperty("/isEdit", true);
            // Copy selected row data to NewProduct for the Dialog
            oModel.setProperty("/NewProduct", Object.assign({}, oData));
            this._openFragment();
        },

        // --- READ (Show details in MessageBox) ---
        onRead: function () {
            var oTable = this.byId("idProductsTable");
            var oSelectedItem = oTable.getSelectedItem();
            if (!oSelectedItem) {
                MessageToast.show("Please select a row to Read");
                return;
            }
            var oData = oSelectedItem.getBindingContext("localModel").getObject();
            MessageBox.information("Product Details:\n\nID: " + oData.ID + "\nName: " + oData.Name + "\nCategory: " + oData.Category + "\nPrice: " + oData.Price + " INR");
        },

        _openFragment: function () {
            if (!this._pDialog) {
                this._pDialog = Fragment.load({
                    id: this.getView().getId(),
                    name: "project9.view.fragments.AddProduct",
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

        // --- SAVE ---
        onSaveProduct: function () {
            var oModel = this.getView().getModel("localModel");
            var aProducts = oModel.getProperty("/Products");
            var oNew = Object.assign({}, oModel.getProperty("/NewProduct"));
            var bIsEdit = oModel.getProperty("/isEdit");

            if (!oNew.ID || !oNew.Name) {
                MessageToast.show("Please enter ID and Name");
                return;
            }

            if (bIsEdit) {
                var iIndex = aProducts.findIndex(p => p.ID === oNew.ID);
                if (iIndex > -1) {
                    aProducts[iIndex] = oNew;
                    MessageToast.show("Product Updated Successfully");
                }
            } else {
                if (aProducts.some(p => p.ID === oNew.ID)) {
                    MessageToast.show("ID already exists!");
                    return;
                }
                aProducts.push(oNew);
                MessageToast.show("Product Created Successfully");
            }

            oModel.setProperty("/Products", aProducts);
            this.onCloseDialog();
        },

        // --- DELETE ---
        onDelete: function () {
            var oTable = this.byId("idProductsTable");
            var oSelectedItem = oTable.getSelectedItem();
            if (!oSelectedItem) {
                MessageToast.show("Select an item to delete");
                return;
            }
            var sPath = oSelectedItem.getBindingContextPath("localModel");
            var iIndex = parseInt(sPath.split("/").pop());
            var aData = this.getView().getModel("localModel").getProperty("/Products");

            MessageBox.confirm("Delete this item permanently?", {
                onClose: function (sAction) {
                    if (sAction === "OK") {
                        aData.splice(iIndex, 1);
                        this.getView().getModel("localModel").setProperty("/Products", aData);
                        oTable.removeSelections();
                        MessageToast.show("Deleted");
                    }
                }.bind(this)
            });
        },

        onCloseDialog: function () {
            this.byId("idAddDialog").close();
        }
    });
});