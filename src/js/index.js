import { getProductsList } from './get-products.js';

document.addEventListener('DOMContentLoaded', async () => {

    const productsContainer = document.querySelector('.product-list');

    // load sản phẩm
    await getProductsList(100, productsContainer);

    // tìm kiếm
    const searchInput = document.querySelector('#searchInput');

    // kiểm tra nếu tồn tại input
    if (!searchInput) {
        console.error('Không tìm thấy ô tìm kiếm');
        return;
    }

    searchInput.addEventListener('input', () => {

        const keyword = searchInput.value
            .trim()
            .toLowerCase();

        // lấy toàn bộ sản phẩm
        const products = productsContainer.querySelectorAll('.product-item');

        products.forEach(product => {

            // lấy tên sản phẩm
            const productName = product
                .querySelector('h5')
                ?.textContent
                .toLowerCase() || '';

            // kiểm tra tên sản phẩm
            if (productName.includes(keyword)) {
                product.style.display = 'block';
            } else {
                product.style.display = 'none';
            }

        });

    });

});