import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import Countdown from './Countdown';
import { Heart, Gavel, Clock } from 'lucide-react';

/**
 * ProductCard
 * Props:
 *   product   — full product object
 *   variant   — 'grid' (default) | 'list' | 'compact'
 *   onSave    — callback for save/wishlist
 */
export default function ProductCard({ product, variant = 'grid', onSave }) {
  const {
    id, name, shopName, image, price, size, brand,
    condition, status, sellingMode, dropTime, auctionId,
  } = product;

  const isComingSoon = status === 'coming_soon';
  const isAuction = status === 'auctioning';
  const isSold = status === 'sold';

  const formattedPrice = price
    ? new Intl.NumberFormat('vi-VN').format(price) + ' ₫'
    : 'Auction';

  if (variant === 'list') {
    return (
      <Link
        to={isAuction ? `/auction/${auctionId}` : `/product/${id}`}
        className="flex gap-4 bg-white rounded-2xl border border-[#E8DFD0] p-4 card-hover group"
      >
        <div className="product-img-wrap w-24 h-24 rounded-xl flex-shrink-0 relative overflow-hidden bg-[#F2EDE4]">
          <img src={image} alt={name} className="w-full h-full object-cover" />
          {isSold && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white text-xs font-bold">SOLD</span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-[#A08060] mb-0.5">{shopName}</p>
              <h3 className="text-sm font-semibold text-[#2C2420] leading-snug line-clamp-1">{name}</h3>
              <p className="text-xs text-[#7A5C3E] mt-0.5">{brand} · {size} · {condition}</p>
            </div>
            <StatusBadge status={status} />
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-base font-bold text-[#4A3728] font-mono">{formattedPrice}</span>
            {isComingSoon && dropTime && (
              <Countdown targetDate={dropTime} compact className="text-xs" />
            )}
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link
        to={isAuction ? `/auction/${auctionId}` : `/product/${id}`}
        className="flex flex-col bg-white rounded-xl border border-[#E8DFD0] overflow-hidden card-hover group"
      >
        <div className="product-img-wrap relative h-36 bg-[#F2EDE4]">
          <img src={image} alt={name} className="w-full h-full object-cover" />
          <StatusBadge status={status} className="absolute top-2 left-2" />
        </div>
        <div className="p-2.5">
          <p className="text-[10px] text-[#A08060] truncate">{shopName}</p>
          <h3 className="text-xs font-semibold text-[#2C2420] line-clamp-1 mt-0.5">{name}</h3>
          <p className="text-xs font-bold text-[#4A3728] font-mono mt-1">{formattedPrice}</p>
        </div>
      </Link>
    );
  }

  // Default: grid
  return (
    <div className="flex flex-col bg-white rounded-2xl border border-[#E8DFD0] overflow-hidden card-hover group relative">
      {/* Image */}
      <Link to={isAuction ? `/auction/${auctionId}` : `/product/${id}`} className="block">
        <div className="product-img-wrap relative h-64 bg-[#F2EDE4]">
          <img src={image} alt={name} className="w-full h-full object-cover" />
          {/* Overlay badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            <StatusBadge status={status} />
            {sellingMode === 'scheduled_drop' && (
              <span className="bg-[#2C2420] text-[#FAF7F2] text-[10px] font-semibold px-2 py-0.5 rounded-full">
                Drop
              </span>
            )}
          </div>
          {/* Save button */}
          <button
            onClick={(e) => { e.preventDefault(); onSave?.(id); }}
            className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors opacity-0 group-hover:opacity-100"
          >
            <Heart size={15} className="text-[#7A5C3E]" />
          </button>
          {/* Sold overlay */}
          {isSold && (
            <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
              <span className="bg-white text-[#2C2420] font-bold text-sm px-4 py-1.5 rounded-full">SOLD</span>
            </div>
          )}
          {/* Auction icon */}
          {isAuction && (
            <div className="absolute bottom-3 right-3 bg-red-600 text-white p-1.5 rounded-full shadow-md">
              <Gavel size={13} />
            </div>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <p className="text-[11px] text-[#A08060] font-medium">{shopName}</p>
        <Link to={isAuction ? `/auction/${auctionId}` : `/product/${id}`}>
          <h3 className="text-sm font-semibold text-[#2C2420] leading-snug line-clamp-2 hover:text-[#7A5C3E] transition-colors">
            {name}
          </h3>
        </Link>
        <p className="text-xs text-[#A08060]">{brand} · Size {size} · {condition}</p>

        {/* Price + timer row */}
        <div className="flex items-center justify-between mt-auto pt-2">
          <span className="text-base font-bold text-[#4A3728] font-mono">
            {isAuction ? (
              <span className="flex items-center gap-1 text-red-600">
                <Gavel size={13} /> Bidding
              </span>
            ) : formattedPrice}
          </span>
          {isComingSoon && dropTime && (
            <Countdown targetDate={dropTime} compact urgent={3600} className="text-xs" />
          )}
          {status === 'holding' && product.holdExpiresAt && (
            <span className="flex items-center gap-1 text-xs text-[#C4714A]">
              <Clock size={12} />
              <Countdown targetDate={product.holdExpiresAt} compact className="text-xs text-[#C4714A]" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
