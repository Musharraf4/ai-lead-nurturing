import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { addToCart, removeFromCart } from "../../redux/slices/cartSlice";
import { toast } from "react-toastify";
import { ShoppingCart, Plus, Minus, Package } from "lucide-react";
import { useAppContext } from "../../contexts/AppContext";
import { isPublicKiosk, getCompanyId } from "../../lib/iframeSessionUtils";

const KioskCard = ({ product }) => {
  console.log('---------------->',product);
  const { getFormattedPrice } = useAppContext();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);

  // Since product doesn't have stock/price info (it's in variants), we'll show a "View Variants" button instead
  // Check if any variant of this product is in cart
  const productVariantsInCart = cartItems.filter((item) => item.productId === product?.id);
  const totalVariantsInCart = productVariantsInCart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (e) => {
    e.stopPropagation(); // Prevent card click when clicking the cart button
    // Navigate to variants page instead of adding to cart directly
    if (product && product.id) {
      const publicKiosk = isPublicKiosk();
      if (publicKiosk) {
        const companyId = getCompanyId();
        navigate(`/kiosk-public/${companyId}/variants`, {
          state: { productData: product },
        });
      } else {
        navigate("/kiosk-view/variants", {
          state: { productData: product },
        });
      }
    }
  };

  const stars = Array.from({ length: 5 }, (_, index) => (
    <svg
      key={index}
      className={`w-4 h-4 ${
        index < product?.rating ? "text-yellow-300" : "text-gray-300"
      }`}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      viewBox="0 0 22 20"
    >
      <path d="M20.924 7.625a1.523 1.523 0 0 0-1.238-1.044l-5.051-.734-2.259-4.577a1.534 1.534 0 0 0-2.752 0L7.365 5.847l-5.051.734A1.535 1.535 0 0 0 1.463 9.2l3.656 3.563-.863 5.031a1.532 1.532 0 0 0 2.226 1.616L11 17.033l4.518 2.375a1.534 1.534 0 0 0 2.226-1.617l-.863-5.03L20.537 9.2a1.523 1.523 0 0 0 .387-1.575Z" />
    </svg>
  ));

  return (
    <Card
      className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer"
      onClick={() => {
        if (product && product.id) {
          const publicKiosk = isPublicKiosk();
          if (publicKiosk) {
            const companyId = getCompanyId();
            navigate(`/kiosk-public/${companyId}/variants`, {
              state: { productData: product },
            });
          } else {
            navigate("/kiosk-view/variants", {
              state: { productData: product },
            });
          }
        } else {
          console.error("Product or product.id is undefined. Cannot navigate.");
        }
      }}
    >
      <div className="relative group">
        <img
          src={product?.images[0]?.image_url}
          alt={product?.title}
          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Cart Quantity Badge - Show when variants of this product are in cart */}
        {totalVariantsInCart > 0 && (
          <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg group-hover:opacity-0 transition-opacity duration-200">
            {totalVariantsInCart}
          </div>
        )}

        {/* Quick View Variants Button - Show on hover */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={handleAddToCart}
            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full shadow-lg transform hover:scale-105 transition-all duration-200"
            title="View variants"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-sm font-medium text-black-800 mb-2 line-clamp-2">
          {product?.name?.substring(0, 50)}
        </h3>
        
        {/* Show category if available */}
        {product?.category?.name && (
          <div className="mb-2">
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {product.category.name}
            </span>
          </div>
        )}

        {/* Show variants count if available */}
        {product?.variants_count !== undefined && (
          <div className="mb-2">
            <span className="text-sm text-gray-600">
              {product.variants_count} variant{product.variants_count !== 1 ? 's' : ''} available
            </span>
          </div>
        )}

        {/* View Variants Section */}
        <div className="mt-3">
          <button
            onClick={handleAddToCart}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors duration-200 justify-center"
          >
            <Package className="w-4 h-4" />
            View Variants
          </button>
          
          {/* Show cart summary if variants are in cart */}
          {totalVariantsInCart > 0 && (
            <div className="mt-2 text-center">
              <span className="text-xs text-green-600 font-medium">
                {totalVariantsInCart} item{totalVariantsInCart !== 1 ? 's' : ''} in cart
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default KioskCard;
