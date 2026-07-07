import cds from '@sap/cds';
import * as fs from 'fs';
import * as path from 'path';

export default cds.service.impl(async function (this: any) {
    const { Suppliers, Products, ProductReviews } = this.entities;

    // =========================================================================
    // 🚀 CREATION LIFECYCLE EVENT HANDLERS
    // =========================================================================
    
    // 1. Handle Supplier Saving (Works WITH or WITHOUT an associated product)
    this.before('SAVE', 'Suppliers', async (req: any) => {
        const supplierData = req.data;
        
        try {
            const suppliersCsvPath = path.join(__dirname, '../db/data/my.company.management-Suppliers.csv');
            const sName = (supplierData.name || '').replace(/,/g, ' ');
            const sEmail = (supplierData.email || '').replace(/,/g, ' ');
            const pName = (supplierData.newProductName || '').replace(/,/g, ' ');
            const pCategory = (supplierData.newProductCategory || 'General').replace(/,/g, ' ');
            const pPrice = supplierData.newProductPrice || 0.00;

            const supplierCsvLine = `\n${supplierData.ID},${sName},${sEmail},${supplierData.rating || 0},${pName},${pCategory},${pPrice}`;
            fs.appendFileSync(suppliersCsvPath, supplierCsvLine, 'utf8');
            console.log('Successfully wrote Supplier row to CSV!');
        } catch (err) {
            console.error('Error writing Supplier to CSV:', err);
        }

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
                const productsCsvPath = path.join(__dirname, '../db/data/my.company.management-Products.csv');
                const pName = (supplierData.newProductName || '').replace(/,/g, ' ');
                const pCategory = (supplierData.newProductCategory || 'General').replace(/,/g, ' ');
                const pPrice = supplierData.newProductPrice || 0.00;

                const productCsvLine = `\n${newProductGuid},${pName},${pPrice},${pCategory},${supplierData.ID}`;
                fs.appendFileSync(productsCsvPath, productCsvLine, 'utf8');
                console.log('Successfully wrote auto-generated Product row to CSV!');
            } catch (err) {
                console.error('Error writing auto-generated Product to CSV:', err);
            }
        }
    });

    // 2. Handle Product Saving (Works WITH or WITHOUT an inline review, handles optional Supplier link)
    this.before('SAVE', 'Products', async (req: any) => {
        const productData = req.data;
        
        try {
            const productsCsvPath = path.join(__dirname, '../db/data/my.company.management-Products.csv');
            const pName = (productData.name || '').replace(/,/g, ' ');
            const pCategory = (productData.category || 'General').replace(/,/g, ' ');
            const pPrice = productData.price || 0.00;
            const sId = productData.supplier_ID || ''; // Optional connection field

            const rName = (productData.newReviewer || '').replace(/,/g, ' ');
            const rComment = (productData.newReviewComment || '').replace(/,/g, ' ');
            const rRating = productData.newReviewRating || 0;

            const productCsvLine = `\n${productData.ID},${pName},${pPrice},${pCategory},${sId},${rName},${rRating},${rComment}`;
            fs.appendFileSync(productsCsvPath, productCsvLine, 'utf8');
            console.log('Successfully saved Product directly to CSV!');
        } catch (err) {
            console.error('Error writing standalone Product to CSV:', err);
        }

        if (productData.newReviewer || productData.newReviewComment) {
            const newReviewGuid = cds.utils.uuid();
            await INSERT.into(ProductReviews).entries({
                ID: newReviewGuid,
                reviewer: productData.newReviewer,
                rating: productData.newReviewRating || 0,
                comment: productData.newReviewComment,
                product_ID: productData.ID
            });

            try {
                const reviewsCsvPath = path.join(__dirname, '../db/data/my.company.management-ProductReviews.csv');
                const cleanReviewer = (productData.newReviewer || '').replace(/,/g, ' ');
                const cleanComment = (productData.newReviewComment || '').replace(/,/g, ' ');

                const reviewCsvLine = `\n${newReviewGuid},${cleanReviewer},${productData.newReviewRating || 0},${cleanComment},${productData.ID}`;
                fs.appendFileSync(reviewsCsvPath, reviewCsvLine, 'utf8');
                console.log('Successfully wrote auto-generated Review row to CSV!');
            } catch (err) {
                console.error('Error writing auto-generated Review to CSV:', err);
            }
        }
    });

    // 3. Intercept standalone Review Submissions
    this.before('SAVE', 'ProductReviews', async (req: any) => {
        const reviewData = req.data;
        try {
            const reviewsCsvPath = path.join(__dirname, '../db/data/my.company.management-ProductReviews.csv');
            const cleanReviewer = (reviewData.reviewer || '').replace(/,/g, ' ');
            const cleanComment = (reviewData.comment || '').replace(/,/g, ' ');

            const reviewCsvLine = `\n${reviewData.ID},${cleanReviewer},${reviewData.rating || 0},${cleanComment},${reviewData.product_ID || ''}`;
            fs.appendFileSync(reviewsCsvPath, reviewCsvLine, 'utf8');
            console.log('Successfully saved Review data back to CSV storage safely!');
        } catch (err) {
            console.error('CSV sync error during review creation:', err);
        }
    });

    // =========================================================================
    // 📝 UPDATE/EDIT LIFECYCLE EVENT HANDLERS
    // =========================================================================
    this.before('UPDATE', 'Products', async (req: any) => {
        const productId = req.data.ID;
        if (!productId) return;

        const existingProduct = await SELECT.one.from(Products).where({ ID: productId });
        const updatedData = { ...existingProduct, ...req.data };

        req.on('succeeded', () => {
            try {
                const productsCsvPath = path.join(__dirname, '../db/data/my.company.management-Products.csv');
                if (fs.existsSync(productsCsvPath)) {
                    const lines = fs.readFileSync(productsCsvPath, 'utf8').split('\n');
                    const updatedLines = lines.map(line => {
                        if (line.startsWith(productId)) {
                            const pName = (updatedData.name || '').replace(/,/g, ' ');
                            const pCategory = (updatedData.category || 'General').replace(/,/g, ' ');
                            const pPrice = updatedData.price || 0.00;
                            const sId = updatedData.supplier_ID || '';
                            const rName = (updatedData.newReviewer || '').replace(/,/g, ' ');
                            const rRating = updatedData.newReviewRating || 0;
                            const rComment = (updatedData.newReviewComment || '').replace(/,/g, ' ');
                            return `${productId},${pName},${pPrice},${pCategory},${sId},${rName},${rRating},${rComment}`;
                        }
                        return line;
                    });
                    fs.writeFileSync(productsCsvPath, updatedLines.join('\n'), 'utf8');
                    console.log(`Successfully updated Product CSV entries.`);
                }
            } catch (err) {
                console.error('Failed to update Product CSV file fields:', err);
            }
        });
    });

    // =========================================================================
    // 🗑️ DELETION LIFECYCLE EVENT HANDLERS
    // =========================================================================
    this.before('DELETE', 'Suppliers', async (req: any) => {
        const supplierId = req.data.ID;
        if (!supplierId) return;

        const linkedProducts = await SELECT.from(Products).where({ supplier_ID: supplierId });
        const productIds = linkedProducts.map((p: any) => p.ID);

        if (productIds.length > 0) {
            await DELETE.from(ProductReviews).where({ product_ID: { in: productIds } });
            await DELETE.from(Products).where({ supplier_ID: supplierId });
        }

        try {
            const suppliersCsvPath = path.join(__dirname, '../db/data/my.company.management-Suppliers.csv');
            const productsCsvPath = path.join(__dirname, '../db/data/my.company.management-Products.csv');

            if (fs.existsSync(suppliersCsvPath)) {
                const content = fs.readFileSync(suppliersCsvPath, 'utf8').split('\n');
                const cleanContent = content.filter(line => !line.startsWith(supplierId) && line.trim() !== '');
                fs.writeFileSync(suppliersCsvPath, cleanContent.join('\n'), 'utf8');
            }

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

    this.before('DELETE', 'Products', async (req: any) => {
        const productId = req.data.ID;
        if (!productId) return;

        await DELETE.from(ProductReviews).where({ product_ID: productId });

        try {
            const productsCsvPath = path.join(__dirname, '../db/data/my.company.management-Products.csv');
            const reviewsCsvPath = path.join(__dirname, '../db/data/my.company.management-ProductReviews.csv');

            if (fs.existsSync(productsCsvPath)) {
                const content = fs.readFileSync(productsCsvPath, 'utf8').split('\n');
                const cleanContent = content.filter(line => !line.startsWith(productId) && line.trim() !== '');
                fs.writeFileSync(productsCsvPath, cleanContent.join('\n'), 'utf8');
            }

            if (fs.existsSync(reviewsCsvPath)) {
                const content = fs.readFileSync(reviewsCsvPath, 'utf8').split('\n');
                const cleanContent = content.filter(line => {
                    const parts = line.split(',');
                    return parts[4] !== productId && line.trim() !== '';
                });
                fs.writeFileSync(reviewsCsvPath, cleanContent.join('\n'), 'utf8');
            }
            console.log(`Deleted product ${productId} and cleared related text lines.`);
        } catch (err) {
            console.error('Product CSV deletion error:', err);
        }
    });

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