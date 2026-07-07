using { my.company.management as mgmt } from '../db/data-model';

service CatalogService {
    @odata.draft.enabled
    entity Suppliers as projection on mgmt.Suppliers;

    @odata.draft.enabled
    entity Products as projection on mgmt.Products; 
    
    @odata.draft.enabled
    entity ProductReviews as projection on mgmt.ProductReviews;
}

// =========================================================================
// 📇 UI LAYOUT ANNOTATIONS: SUPPLIERS
// =========================================================================
annotate CatalogService.Suppliers with @(
    UI.LineItem : [
        { Value : name,           Label : 'Supplier Name' },
        { Value : email,          Label : 'Email Address' },
        { Value : rating,         Label : 'Supplier Rating' },
        { Value : newProductName, Label : 'Supplies Product' } 
    ],
    UI.FieldGroup #SupplierDetails : {
        Data : [
            { Value : name,    Label : 'Supplier Name' },
            { Value : email,   Label : 'Email Address' },
            { Value : rating,  Label : 'Rating Score (1-5)' }
        ]
    },
    UI.FieldGroup #ProductCreation : {
        Data : [
            { Value : newProductName,     Label : 'Product Name' },
            { Value : newProductCategory, Label : 'Category' },
            { Value : newProductPrice,    Label : 'Price' }
        ]
    },
    UI.Facets : [
        { $Type: 'UI.ReferenceFacet', ID: 'SupplierDetailsFacet', Label: 'General Information', Target: '@UI.FieldGroup#SupplierDetails' },
        { $Type: 'UI.ReferenceFacet', ID: 'ProductCreationFacet', Label: 'Quick Product Addition', Target: '@UI.FieldGroup#ProductCreation' }
    ]
);

// =========================================================================
// 📦 UI LAYOUT ANNOTATIONS: PRODUCTS
// =========================================================================
annotate CatalogService.Products with @(
    Common.SideEffects : {
        TargetProperties : [ 'name', 'price', 'category' ]
    },
    UI.LineItem : [
        { Value : name,          Label : 'Product Name' },
        { Value : price,         Label : 'Price' },
        { Value : category,      Label : 'Category' },
        { Value : supplier.name, Label : 'Provided By (Supplier)' },
        { Value : newReviewer,   Label : 'Latest Reviewer' }
    ],
    UI.FieldGroup #ProductDetails : {
        Data : [
            { Value : name,        Label : 'Product Name' },
            { Value : price,       Label : 'Price' },
            { Value : category,    Label : 'Category' },
            { Value : supplier_ID, Label : 'Supplier ID Link (Optional)' }
        ]
    },
    UI.FieldGroup #ReviewCreation : {
        Data : [
            { Value : newReviewer,      Label : 'Reviewer Name' },
            { Value : newReviewRating,  Label : 'Rating Score (1-5)' },
            { Value : newReviewComment, Label : 'Review Comment' }
        ]
    },
    UI.Facets : [
        { $Type: 'UI.ReferenceFacet', ID: 'ProductDetailsFacet', Label: 'Product Properties Information', Target: '@UI.FieldGroup#ProductDetails' },
        { $Type: 'UI.ReferenceFacet', ID: 'ReviewCreationFacet',  Label: 'Quick Review Addition',       Target: '@UI.FieldGroup#ReviewCreation' }
    ]
);

// =========================================================================
// 💬 UI LAYOUT ANNOTATIONS: PRODUCT REVIEWS
// =========================================================================
annotate CatalogService.ProductReviews with @(
    UI.LineItem : [
        { Value : reviewer,   Label : 'Reviewer Name' },
        { Value : rating,     Label : 'Rating (1-5)' },
        { Value : comment,    Label : 'Review Comment' }
    ],
    UI.FieldGroup #ReviewDetails : {
        Data : [
            { Value : reviewer,   Label : 'Reviewer Name' },
            { Value : rating,     Label : 'Rating Score (1-5)' },
            { Value : comment,    Label : 'Your Review Comment Text' }
        ]
    },
    UI.Facets : [
        { $Type: 'UI.ReferenceFacet', ID: 'ReviewDetailsFacet', Label: 'Review Assessment Entry', Target: '@UI.FieldGroup#ReviewDetails' }
    ]
);