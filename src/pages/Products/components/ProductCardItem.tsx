import { memo, useCallback } from "react";
import { ProductType } from "../../../types/productType";
import {
  Avatar,
  Box,
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { formatDateInput } from "../../../utils/handlers/formatDateInput";
import { formattedAmount } from "../../../utils/handlers/formatMoney";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useAppDispatch } from "../../../redux/hooks";
import { productActions } from "../../../actions/productActions";
import { setProductModal } from "../../../redux/slices/productSlice";
import { styled } from "@mui/material/styles";

interface ProductCartItemProps {
  product: ProductType;
}

const StyledCard = styled(Card)(({ theme }) => ({
  width: "100%",
  maxWidth: 320,
  borderRadius: 16,
  boxShadow: "0 6px 24px rgba(0, 0, 0, 0.06)",
  background: theme.palette.background.paper,
  transition: "transform 0.25s ease, box-shadow 0.25s ease",
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.12)",
  },
}));

const StyledAvatar = styled(Avatar)(({ theme }) => ({
  width: 48,
  height: 48,
  border: `2px solid ${theme.palette.background.paper}`,
  transition: "all 0.3s ease",
  "&:hover": { transform: "scale(1.08)", opacity: 0.95 },
}));

const StyledCardMedia = styled(CardMedia)(({ theme }) => ({
  height: 200,
  objectFit: "cover",
  borderTopLeftRadius: 16,
  borderTopRightRadius: 16,
  transition: "transform 0.3s ease, opacity 0.3s ease",
}));

const StyledIconButton = styled(IconButton)(({ theme }) => ({
  borderRadius: 8,
  padding: 8,
  backgroundColor: theme.palette.action.hover,
  transition: "all 0.2s ease-in-out",
  "&:hover": {
    backgroundColor: theme.palette.primary.main,
    color: "#fff",
    transform: "scale(1.05)",
  },
}));

const ProductCartItem = memo(({ product }: ProductCartItemProps) => {
  const dispatch = useAppDispatch();

  const handleEdit = useCallback(() => {
    dispatch(setProductModal({ open: true, data: product }));
  }, [dispatch, product]);

  const handleDelete = () => {
    product._id && dispatch(productActions.delete(product._id));
  };

  return (
    <Box sx={{ p: 1.5 }}>
      <StyledCard>
        {/* Product Image */}
        <StyledCardMedia image={product.images[0] || "/fallback-image.jpg"} />

        {/* Shop Info */}
        <CardActionArea
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            bgcolor: "rgba(0, 0, 0, 0.03)",
          }}
        >
          <StyledAvatar
            src={product.shop.user?.avatar}
            alt={product.shop.name}
          />
          <Typography
            variant="subtitle2"
            fontWeight={600}
            color="text.primary"
            noWrap
            sx={{
              "&:hover": { color: "primary.main" },
            }}
          >
            {product.shop.name || "Anonymous"}
          </Typography>
        </CardActionArea>

        {/* Product Details */}
        <CardContent sx={{ px: 2, py: 1.5 }}>
          <Typography
            variant="h6"
            fontWeight={600}
            textTransform="capitalize"
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              mb: 1,
              color: "text.primary",
            }}
          >
            {product.title.length > 30
              ? product.title.slice(0, 30) + "..."
              : product.title}
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
            Category: {product.category}
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            sx={{ mb: 1.5, flexWrap: "wrap", gap: 1 }}
          >
            {product.tags.map((tag) => (
              <Chip
                key={tag.name}
                label={tag.name}
                size="small"
                sx={{
                  borderRadius: 2,
                  fontSize: 12,
                  bgcolor: "primary.light",
                  color: "primary.dark",
                  fontWeight: 500,
                }}
              />
            ))}
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            justifyContent="space-between"
            sx={{ mb: 1 }}
          >
            <Typography variant="caption" color="text.secondary">
              {formatDateInput(product.createdAt)}
            </Typography>
            <Chip
              label={product.status ? "Active" : "Inactive"}
              size="small"
              color={product.status ? "success" : "error"}
              sx={{ fontWeight: 600, borderRadius: 2 }}
            />
          </Stack>

          <Stack direction="row" spacing={1} justifyContent="space-between">
            <Typography variant="body2" color="text.secondary">
              Qty: {product.currentQuantity}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sold: {product.sold}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Views: {product.views}
            </Typography>
          </Stack>
        </CardContent>

        {/* Pricing Info */}
        <CardContent sx={{ px: 2, py: 1.5, bgcolor: "grey.50" }}>
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            justifyContent="center"
            sx={{ flexWrap: "wrap" }}
          >
            {product.discount && (
              <Typography
                variant="body2"
                color="text.disabled"
                sx={{ textDecoration: "line-through" }}
              >
                {formattedAmount(product.price ?? 0)}
              </Typography>
            )}
            {product.discount && (
              <Chip
                label={`-${product.discount}%`}
                size="small"
                sx={{
                  bgcolor: "error.light",
                  color: "error.dark",
                  fontWeight: 600,
                }}
              />
            )}
            <Typography variant="h6" fontWeight={700} color="success.main">
              {formattedAmount(product.lastPrice ?? 0)} / {product.unit}
            </Typography>
          </Stack>
          <Typography
            variant="caption"
            color="text.secondary"
            textAlign="center"
            sx={{ mt: 1 }}
          >
            Revenue:{" "}
            {formattedAmount(product.sold ? product.sold * product.price : 0)}
          </Typography>
        </CardContent>

        {/* Actions */}
        <CardActions sx={{ p: 2, justifyContent: "center", gap: 1.5 }}>
          <StyledIconButton onClick={handleDelete}>
            <DeleteIcon fontSize="small" />
          </StyledIconButton>
          <StyledIconButton onClick={handleEdit}>
            <EditIcon fontSize="small" />
          </StyledIconButton>
          <StyledIconButton disabled>
            {product.status ? (
              <VisibilityIcon fontSize="small" />
            ) : (
              <VisibilityOffIcon fontSize="small" />
            )}
          </StyledIconButton>
        </CardActions>
      </StyledCard>
    </Box>
  );
});

export default ProductCartItem;
