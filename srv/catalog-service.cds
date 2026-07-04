using { my.company.management as mgmt } from '../db/data-model';

service CatalogService {
    @odata.draft.enabled
    entity Suppliers as projection on mgmt.Suppliers;

    @odata.draft.enabled
    entity Products as projection on mgmt.Products; 

    @odata.draft.enabled
    entity ProductReviews as projection on mgmt.ProductReviews;
}

// UI LAYOUT ANNOTATIONS: SUPPLIERS
annotate CatalogService.Suppliers with @(
    UI.LineItem : [
        { Value : ID,             Label : 'Supplier ID' },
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
        {
            $Type  : 'UI.ReferenceFacet',
            ID     : 'SupplierDetailsFacet',
            Label  : 'General Information',
            Target : '@UI.FieldGroup#SupplierDetails'
        },
        {
            $Type  : 'UI.ReferenceFacet',
            ID     : 'ProductCreationFacet',
            Label  : 'Product Catalog Item Details',
            Target : '@UI.FieldGroup#ProductCreation'
        }
    ]
);

// UI LAYOUT ANNOTATIONS: PRODUCTS
annotate CatalogService.Products with @(
    UI.LineItem : [
        { Value : ID,            Label : 'Product ID' },
        { Value : name,          Label : 'Product Name' },
        { Value : price,         Label : 'Price' },
        { Value : category,      Label : 'Category' },
        { Value : supplier.name, Label : 'Provided By (Supplier)' } // ◄ Safely uses standard relational path navigation!
    ]
);

// UI LAYOUT ANNOTATIONS: PRODUCT REVIEWS
annotate CatalogService.ProductReviews with @(
    // Configures the columns in your main table grid view
    UI.LineItem : [
        { Value : reviewer,   Label : 'Reviewer Name' },
        { Value : rating,     Label : 'Rating (1-5)' },
        { Value : comment,    Label : 'Review Comment' },
        { Value : product_ID, Label : 'Target Product ID' }
    ],

    // Configures the fields that show up when clicking "Create"
    UI.FieldGroup #ReviewDetails : {
        Data : [
            { Value : reviewer,   Label : 'Your Name' },
            { Value : rating,     Label : 'Rating Score (1-5)' },
            { Value : comment,    Label : 'Detailed Comment' },
            { Value : product_ID, Label : 'Product ID Link' }
        ]
    },

    // Places the fields inside a formal form block facet
    UI.Facets : [
        {
            $Type  : 'UI.ReferenceFacet',
            ID     : 'ReviewDetailsFacet',
            Label  : 'Write Your Product Review',
            Target : '@UI.FieldGroup#ReviewDetails'
        }
    ]
);