import { Box, LinearProgress, Typography, Paper } from "@mui/material";
import ShopItem from "./ShopItem"; // mình sửa tên component cho đúng
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";
import { memo } from "react";
import { ShopType } from "../../../types/shopType";

const ShopList = memo(({ shops }: { shops: ShopType[] }) => {
  const loading = useAppSelector((state: RootState) => state.shop.loading);

  if (loading) {
    return (
      <Box sx={{ width: "100%", mt: 3 }}>
        <LinearProgress color="primary" />
      </Box>
    );
  }

  if (!shops.length) {
    return (
      <Typography
        variant="h6"
        fontWeight={600}
        align="center"
        sx={{ mt: 10, color: "text.secondary" }}
      >
        There are no shops yet!
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 4,
        px: { xs: 2, sm: 4, md: 6 },
        pt: 6,
        justifyContent: "center",
        backgroundColor: "#f9f9f9",
        borderRadius: 2,
      }}
    >
      {shops.map((shop: ShopType) => (
        <Paper
          key={shop._id}
          elevation={3}
          sx={{
            borderRadius: 3,
            overflow: "hidden",
            transition: "transform 0.3s ease, box-shadow 0.3s ease",
            "&:hover": {
              transform: "translateY(-6px)",
              boxShadow: "0 12px 20px rgba(0,0,0,0.12)",
            },
          }}
        >
          <ShopItem shop={shop} />
        </Paper>
      ))}
    </Box>
  );
});

export default ShopList;
