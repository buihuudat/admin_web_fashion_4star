import { memo, useCallback } from "react";
import { ProductType } from "../../../types/productType";
import {
  Avatar,
  Box,
  Card,
  Grid,
  IconButton,
  Skeleton,
  Typography,
  Chip,
} from "@mui/material";
import { formatDateInput } from "../../../utils/handlers/formatDateInput";
import { formattedAmount } from "../../../utils/handlers/formatMoney";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { productActions } from "../../../actions/productActions";
import { setProductModal } from "../../../redux/slices/productSlice";
import { RootState } from "../../../redux/store";
import { RoleEnum } from "../../../types/roleType";
import { styled } from "@mui/material/styles";

interface ProductListItemProps {
  product: ProductType;
  loading?: boolean;
}

const StyledCard = styled(Card)(({ theme }) => ({
  width: "100%",
  borderRadius: 20,
  boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
  transition: "all 0.25s ease",
  border: `1px solid ${theme.palette.divider}`,
  overflow: "hidden",
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
  },
}));

const StyledProductAvatar = styled(Avatar)(({ theme }) => ({
  borderRadius: 12,
  width: "100%",
  height: 0,
  paddingTop: "100%", // giữ tỉ lệ vuông
  backgroundColor: theme.palette.grey[100],
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  transition: "transform 0.3s ease, opacity 0.3s ease",
  "&:hover": { transform: "scale(1.04)", opacity: 0.95 },
}));

const StyledIconButton = styled(IconButton)(({ theme }) => ({
  transition: "all 0.25s ease",
  "&:hover": {
    transform: "scale(1.1)",
    backgroundColor: theme.palette.action.hover,
  },
  borderRadius: 10,
  padding: 8,
}));

const ProductListItem = memo(
  ({ product, loading = false }: ProductListItemProps) => {
    const dispatch = useAppDispatch();
    const user = useAppSelector((state: RootState) => state.user.user);

    const handleEdit = useCallback(() => {
      dispatch(setProductModal({ open: true, data: product }));
    }, [dispatch, product]);

    const handleDelete = () => {
      product._id && dispatch(productActions.delete(product._id));
    };

    if (loading) {
      return (
        <StyledCard sx={{ mb: 3, p: 2 }}>
          <Skeleton
            variant="rectangular"
            width="100%"
            height={200}
            sx={{ borderRadius: 2 }}
          />
          <Box sx={{ mt: 2 }}>
            <Skeleton variant="text" width="70%" height={28} />
            <Skeleton variant="text" width="50%" height={20} />
          </Box>
        </StyledCard>
      );
    }

    return (
      <StyledCard sx={{ mb: 3 }}>
        <Grid container>
          {/* Hình ảnh */}
          <Grid item xs={12} sm={4} md={3}>
            <Box sx={{ p: 2 }}>
              <img
                src={product.images[0]}
                alt=""
                style={{
                  width: "100%",
                  height: 300,
                  borderRadius: 12,
                  objectFit: "cover",
                }}
              />
            </Box>
          </Grid>

          {/* Nội dung */}
          <Grid item xs={12} sm={8} md={9}>
            <Box
              sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1 }}
            >
              {/* Tiêu đề + trạng thái */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ flexGrow: 1, lineHeight: 1.3 }}
                >
                  {product.title}
                </Typography>
                <Chip
                  label={product.status ? "Active" : "Inactive"}
                  size="small"
                  color={product.status ? "success" : "error"}
                  sx={{ fontWeight: 600 }}
                />
              </Box>

              {/* Shop */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Avatar
                  src={product.shop.user?.avatar}
                  alt={product.shop.name}
                  sx={{ width: 32, height: 32 }}
                />
                <Typography
                  variant="body1"
                  fontWeight={500}
                  color="text.primary"
                  sx={{
                    "&:hover": { color: "primary.main" },
                    cursor: "pointer",
                  }}
                >
                  {product.shop.name || "Anonymous"}
                </Typography>
              </Box>

              {/* Thông tin phụ */}
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  {product.category}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatDateInput(product.createdAt)}
                </Typography>
                <Chip
                  label={`Qty: ${product.currentQuantity}`}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  label={`Sold: ${product.sold}`}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  label={`Views: ${product.views}`}
                  size="small"
                  variant="outlined"
                />
              </Box>

              {/* Giá */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {product.discount && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ textDecoration: "line-through" }}
                  >
                    {formattedAmount(product.price ?? 0)}
                  </Typography>
                )}
                {product.discount && (
                  <Chip
                    label={`${product.discount}% OFF`}
                    size="small"
                    color="warning"
                  />
                )}
                <Typography variant="h6" fontWeight={700} color="success.main">
                  {formattedAmount(product.lastPrice ?? 0)}/{product.unit}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Rev:{" "}
                  {formattedAmount(
                    product.sold ? product.sold * product.price : 0
                  )}
                </Typography>
              </Box>

              {/* Tags */}
              {product.tags.length > 0 && (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {product.tags.map((tag) => (
                    <Chip
                      key={tag.name}
                      label={tag.name}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Box>
              )}

              {/* Actions */}
              <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                {user.permissions?.roles.includes(RoleEnum.Update) && (
                  <StyledIconButton
                    color="primary"
                    onClick={handleEdit}
                    sx={{
                      bgcolor: "primary.light",
                      "&:hover": {
                        bgcolor: "primary.main",
                        color: "white",
                      },
                    }}
                  >
                    <EditIcon fontSize="small" />
                  </StyledIconButton>
                )}
                {user.permissions?.roles.includes(RoleEnum.Delete) && (
                  <StyledIconButton
                    color="error"
                    onClick={handleDelete}
                    sx={{
                      bgcolor: "error.light",
                      "&:hover": {
                        bgcolor: "error.main",
                        color: "white",
                      },
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </StyledIconButton>
                )}
                <StyledIconButton
                  color="primary"
                  disabled
                  sx={{ bgcolor: "action.disabledBackground" }}
                >
                  {product.status ? (
                    <VisibilityIcon fontSize="small" />
                  ) : (
                    <VisibilityOffIcon fontSize="small" />
                  )}
                </StyledIconButton>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </StyledCard>
    );
  }
);

export default ProductListItem;
