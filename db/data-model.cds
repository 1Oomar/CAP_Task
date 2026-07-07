namespace my.company.management;

entity Suppliers {
    key ID             : UUID;
    name               : String;
    email              : String;
    rating             : Integer;
    newProductName     : String; 
    newProductCategory : String;
    newProductPrice    : Decimal(10,2);
    products           : Association to many Products on products.supplier = $self;
}

entity Products {
    key ID             : UUID;
    name               : String;
    price              : Decimal(10,2);
    category           : String;
    externalRating     : Decimal(3,2);
    averageRating      : Decimal(3,2);
    
    // 🌟 NEW: Flat fields for inline Review creation
    newReviewer        : String;
    newReviewRating    : Integer;
    newReviewComment   : String;

    supplier           : Association to Suppliers;
    reviews            : Association to many ProductReviews on reviews.product = $self;
}

entity ProductReviews {
    key ID       : UUID;
    reviewer     : String;
    rating       : Integer;
    comment      : String;
    product      : Association to Products;
}