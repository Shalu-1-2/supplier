import React, { useEffect, useState } from 'react';
import BottomBar from '../Components/BottomBar';
import '../Pages/CSS/Products.css';
import { NavLink } from 'react-router-dom';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import Notification from '../Components/Notification';
import supplierApi from '../services/api';
import Skeleton from '../Components/Skeleton';
import { confirmAction, showSuccess } from '../utils/notify';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supplierApi
      .getProducts()
      .then((data) => {
        if (Array.isArray(data)) {
          setProducts(data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    const result = await confirmAction('Delete Product?', 'This product will be removed from your catalog.', 'Yes, delete');
    if (!result.isConfirmed) return;
    await supplierApi.deleteProduct(id);
    setProducts((prev) => prev.filter((p) => String(p.id) !== String(id)));
    showSuccess('Product deleted successfully');
  };

  return (
    <>
      <div className="home-header-top">
        <h3>Products</h3>
        <Notification />
      </div>

      <div className="myproduct-outer">
        <h2>My Water Catalog</h2>
        <NavLink to="/add-product" className="add-product-btn">
          <FaPlus />
          Add Product
        </NavLink>
      </div>

      {loading ? (
        <div style={{ padding: '0 16px' }}>
          <Skeleton count={3} />
        </div>
      ) : products.length === 0 ? (
        <div className="no-product">
          <h3>No Products Added</h3>
          <p>Add your first water product to start selling.</p>
          <NavLink to="/add-product" className="add-product-btn">
            <FaPlus />
            Add Product
          </NavLink>
        </div>
      ) : (
        <div className="my-products-supply">
          {products.map((product) => (
            <div className="my-products-card" key={product.id}>
              <div className="my-product-img">
                <img
                  src={product.image ? product.image : '/water-bottle.png'}
                  alt={product.productName}
                />
              </div>

              <div className="product-supply">
                <h3>{product.productName}</h3>
                <p>₹{product.price}</p>
                <p>
                  Water Type:{' '}
                  {Array.isArray(product.waterType)
                    ? product.waterType.join(', ')
                    : product.waterType}
                </p>
                <p>Capacity: {product.capacity}</p>

                <div className="my-product-price">
                  <p>Stock: {product.stock}</p>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <NavLink
                      to={`/edit-product/${product.id}`}
                      className="my-products-edit"
                    >
                      Edit
                    </NavLink>
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id)}
                      title="Delete Product"
                      style={{
                        background: '#fff0ee',
                        color: '#d64545',
                        borderRadius: '10px',
                        padding: '8px 10px',
                        fontSize: '12px',
                        display: 'inline-flex',
                        alignItems: 'center'
                      }}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <BottomBar />
    </>
  );
};

export default Products;
