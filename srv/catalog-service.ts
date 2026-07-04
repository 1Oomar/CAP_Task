import cds from '@sap/cds';
import * as fs from 'fs';
import * as path from 'path';

export default cds.service.impl(async function (this: any) {
    const { Suppliers, Products, ProductReviews } = this.entities;

    // =========================================================================
    // 🚀 CREATION LIFECYCLE EVENT HANDLERS
    // =========================================================================
    
    // 1. Intercept Supplier Form Submissions to Auto-Create Associated Products
    this.before('SAVE', 'Suppliers', async (req: any) => {
        const supplierData = req.data;
        if (supplierData.newProductName) {
            const newProductGuid = cds.utils.uuid();
            await INSERT.into(Products).entries({
                ID: newProductGuid,
                name: supplierData.newProductName,
                category: supplierData.newProductCategory || 'General',
                price: supplierData.newProductPrice || 0.00,
                supplier_ID: supplierData.ID
            });
            try {
                const suppliersCsvPath = path.join(__dirname, '../db/data/my.company.management-Suppliers.csv');
                const productsCsvPath = path.join(__dirname, '../db/data/my.company.management-Products.csv');
                const sName = (supplierData.name || '').replace(/,/g, ' ');
                const pName = (supplierData.newProductName || '').replace(/,/g, ' ');

                const supplierCsvLine = `\n${supplierData.ID},${sName},${supplierData.email},${supplierData.rating},${pName},${supplierData.newProductCategory},${supplierData.newProductPrice}`;
                const productCsvLine = `\n${newProductGuid},${pName},${supplierData.newProductPrice || 0.00},${supplierData.newProductCategory || 'General'},${supplierData.ID}`;

                fs.appendFileSync(suppliersCsvPath, supplierCsvLine, 'utf8');
                fs.appendFileSync(productsCsvPath, productCsvLine, 'utf8');
            } catch (err) {
                console.error('CSV sync error during creation:', err);
            }
        }
    });

    // 2. Intercept Review Submissions to Prevent Delimiter Breaking
    this.before('SAVE', 'ProductReviews', async (req: any) => {
        const reviewData = req.data;
        try {
            const reviewsCsvPath = path.join(__dirname, '../db/data/my.company.management-ProductReviews.csv');
            const cleanReviewer = (reviewData.reviewer || '').replace(/,/g, ' ');
            const cleanComment = (reviewData.comment || '').replace(/,/g, ' ');

            const reviewCsvLine = `\n${reviewData.ID},${cleanReviewer},${reviewData.rating || 0},${cleanComment},${reviewData.product_ID || ''}`;
            fs.appendFileSync(reviewsCsvPath, reviewCsvLine, 'utf8');
        } catch (err) {
            console.error('CSV sync error during review creation:', err);
        }
    });

    // =========================================================================
    // 🗑️ DELETION LIFECYCLE EVENT HANDLERS (THE NEW REVISION)
    // =========================================================================

    // 1. Cascade Deletion: When a Supplier is deleted, remove its Products and update files
    this.before('DELETE', 'Suppliers', async (req: any) => {
        const supplierId = req.data.ID;
        if (!supplierId) return;

        // Find associated products to clean them out too
        const linkedProducts = await SELECT.from(Products).where({ supplier_ID: supplierId });
        const productIds = linkedProducts.map((p: any) => p.ID);

        // Remove linked products and their reviews from active DB
        if (productIds.length > 0) {
            await DELETE.from(ProductReviews).where({ product_ID: { in: productIds } });
            await DELETE.from(Products).where({ supplier_ID: supplierId });
        }

        // Rewrite CSV files to drop the deleted lines
        try {
            const suppliersCsvPath = path.join(__dirname, '../db/data/my.company.management-Suppliers.csv');
            const productsCsvPath = path.join(__dirname, '../db/data/my.company.management-Products.csv');

            // Filter Suppliers CSV
            if (fs.existsSync(suppliersCsvPath)) {
                const content = fs.readFileSync(suppliersCsvPath, 'utf8').split('\n');
                const cleanContent = content.filter(line => !line.startsWith(supplierId) && line.trim() !== '');
                fs.writeFileSync(suppliersCsvPath, cleanContent.join('\n'), 'utf8');
            }

            // Filter Products CSV
            if (fs.existsSync(productsCsvPath) && productIds.length > 0) {
                const content = fs.readFileSync(productsCsvPath, 'utf8').split('\n');
                const cleanContent = content.filter(line => {
                    const parts = line.split(',');
                    return !productIds.includes(parts[0]) && line.trim() !== '';
                });
                fs.writeFileSync(productsCsvPath, cleanContent.join('\n'), 'utf8');
            }
            console.log(`Cascade deleted supplier ${supplierId} and updated physical CSV tables.`);
        } catch (err) {
            console.error('CSV deletion engine error:', err);
        }
    });

    // 2. Single Deletion: When a Product is deleted, clear its Reviews and update files
    this.before('DELETE', 'Products', async (req: any) => {
        const productId = req.data.ID;
        if (!productId) return;

        // Clear reviews linked to this product in the active DB
        await DELETE.from(ProductReviews).where({ product_ID: productId });

        try {
            const productsCsvPath = path.join(__dirname, '../db/data/my.company.management-Products.csv');
            const reviewsCsvPath = path.join(__dirname, '../db/data/my.company.management-ProductReviews.csv');

            // Filter Products CSV
            if (fs.existsSync(productsCsvPath)) {
                const content = fs.readFileSync(productsCsvPath, 'utf8').split('\n');
                const cleanContent = content.filter(line => !line.startsWith(productId) && line.trim() !== '');
                fs.writeFileSync(productsCsvPath, cleanContent.join('\n'), 'utf8');
            }

            // Filter Reviews CSV
            if (fs.existsSync(reviewsCsvPath)) {
                const content = fs.readFileSync(reviewsCsvPath, 'utf8').split('\n');
                const cleanContent = content.filter(line => {
                    const parts = line.split(',');
                    // The product_ID is the 5th item (index 4) in the reviews layout string
                    return parts[4] !== productId && line.trim() !== '';
                });
                fs.writeFileSync(reviewsCsvPath, cleanContent.join('\n'), 'utf8');
            }
            console.log(`Deleted product ${productId} and cleared related text lines.`);
        } catch (err) {
            console.error('Product CSV deletion error:', err);
        }
    });

    // 3. Simple Deletion: When a Review is deleted, update the Review CSV file directly
    this.before('DELETE', 'ProductReviews', async (req: any) => {
        const reviewId = req.data.ID;
        if (!reviewId) return;

        try {
            const reviewsCsvPath = path.join(__dirname, '../db/data/my.company.management-ProductReviews.csv');
            if (fs.existsSync(reviewsCsvPath)) {
                const content = fs.readFileSync(reviewsCsvPath, 'utf8').split('\n');
                const cleanContent = content.filter(line => !line.startsWith(reviewId) && line.trim() !== '');
                fs.writeFileSync(reviewsCsvPath, cleanContent.join('\n'), 'utf8');
                console.log(`Deleted review ${reviewId} straight from mock file storage.`);
            }
        } catch (err) {
            console.error('Review CSV deletion error:', err);
        }
    });
});