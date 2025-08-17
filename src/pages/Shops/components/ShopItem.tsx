import {
  Avatar,
  Box,
  Card,
  CardActionArea,
  CardMedia,
  Paper,
  Typography,
  CardContent,
} from "@mui/material";
import { memo } from "react";
import { ShopType } from "../../../types/shopType";
import { notImage } from "../../../resources/images";
import moment from "moment";

const ShopItem = memo(({ shop }: { shop: ShopType }) => {
  const handleView = () => {
    console.log("viewing", shop._id);
  };

  const isUserObject = typeof shop?.user !== "string";

  return (
    <Box
      sx={{
        cursor: "pointer",
        "&:hover .MuiCard-root": {
          transform: "translateY(-6px)",
          transition: "all 0.3s ease",
        },
      }}
    >
      <Card
        sx={{
          width: 240,
          borderRadius: 3,
          boxShadow: 3,
          overflow: "hidden",
          transition: "all 0.3s ease",
          display: "flex",
          flexDirection: "column",
          padding: 0,
        }}
      >
        <CardActionArea
          onClick={handleView}
          sx={{ height: "100%", display: "flex", flexDirection: "column" }}
        >
          {/* Banner / Cover Image */}
          <CardMedia
            component="img"
            image={shop.image ?? notImage}
            sx={{
              width: "100%",
              height: 140,
              objectFit: "cover",
              borderBottomLeftRadius: 12,
              borderBottomRightRadius: 12,
            }}
            alt={`${shop.name} cover`}
          />

          <CardContent
            sx={{
              p: 2,
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {/* Shop Owner Info */}
            <Box display="flex" alignItems="center" gap={1.5}>
              <Avatar
                src={isUserObject ? shop?.user?.avatar : ""}
                alt="avatar"
                sx={{ width: 36, height: 36 }}
              />
              <Typography variant="body2" fontWeight={600} noWrap>
                {isUserObject
                  ? `${shop.user?.fullname.firstname} ${shop.user?.fullname.lastname}`
                  : "Chủ shop"}
              </Typography>
            </Box>

            {/* Shop Name */}
            <Typography
              variant="h6"
              fontWeight={700}
              align="center"
              gutterBottom
              noWrap
              sx={{
                flexGrow: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 0,
                margin: 0,
              }}
              title={shop.name}
            >
              {shop.name}
            </Typography>

            {/* Created Date */}
            <Typography
              variant="caption"
              color="text.secondary"
              align="center"
              display="block"
            >
              Ngày tạo: {moment(shop.createdAt).format("DD/MM/YYYY")}
            </Typography>
          </CardContent>
        </CardActionArea>
      </Card>
    </Box>
  );
});

export default ShopItem;
