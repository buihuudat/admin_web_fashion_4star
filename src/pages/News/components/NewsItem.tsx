import {
  Box,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Typography,
} from "@mui/material";
import { memo } from "react";
import { NewsType } from "../../../types/newsType";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useAppDispatch } from "../../../redux/hooks";
import moment from "moment";
import { setNewsModel } from "../../../redux/slices/newsSlice";
import { useNavigate } from "react-router-dom";
import { newsActions } from "../../../actions/newsActions";
import { styled } from "@mui/material/styles";

interface NewsItemProps {
  news: NewsType;
}

const StyledCard = styled(Card)(({ theme }) => ({
  width: 320,
  maxWidth: "100%",
  borderRadius: 16,
  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
  background: "linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  "&:hover": {
    transform: "translateY(-6px)",
    boxShadow: "0 12px 32px rgba(0, 0, 0, 0.12)",
  },
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
}));

const StyledCardMedia = styled(CardMedia)(({ theme }) => ({
  height: 180,
  backgroundSize: "cover",
  backgroundPosition: "center",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "scale(1.03)",
    opacity: 0.95,
  },
}));

const StyledIconButton = styled(IconButton)(({ theme }) => ({
  borderRadius: 8,
  padding: 8,
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "scale(1.1)",
    backgroundColor: theme.palette.action.hover,
  },
}));

const TruncatedContent = styled("div")(({ theme }) => ({
  display: "-webkit-box",
  WebkitLineClamp: 3,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
  textOverflow: "ellipsis",
  opacity: 0.8,
  fontSize: 14,
  lineHeight: 1.5,
  color: theme.palette.text.secondary,
}));

const NewsItem = memo(({ news }: NewsItemProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleView = () => {
    dispatch(setNewsModel({ open: true, data: news }));
  };

  const handleDelete = async () => {
    dispatch(newsActions.delete(news._id as string));
  };

  return (
    <StyledCard>
      <StyledCardMedia
        image={news.thumbnail || "/fallback-news-image.jpg"}
        title={news.title}
      />
      <CardContent sx={{ flexGrow: 1, p: 2 }}>
        <Typography
          variant="h6"
          fontWeight={700}
          textTransform="uppercase"
          textAlign="center"
          sx={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            mb: 1.5,
          }}
        >
          {news.title}
        </Typography>
        <TruncatedContent dangerouslySetInnerHTML={{ __html: news.content }} />
      </CardContent>
      <CardActions
        sx={{
          p: 2,
          bgcolor: "rgba(0, 0, 0, 0.04)",
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <Box sx={{ width: "100%" }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Category: <b>{news.category}</b>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Views: <b>{news.viewCount}</b>
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Author:{" "}
              <b
                style={{
                  cursor: "pointer",
                  color: "success.main",
                  transition: "color 0.3s ease",
                }}
                onClick={() =>
                  navigate(`/users/${news.author?._id || ""}`, {
                    state: { user: news.author },
                  })
                }
                onMouseEnter={(e) => (e.currentTarget.style.color = "#2e7d32")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#4caf50")}
              >
                {news.author?.username || "Anonymous"}
              </b>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Created: <b>{moment(news.createdAt).format("MMM D, YYYY")}</b>
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {news.tags.map((tag) => (
              <Chip
                key={tag.name}
                label={tag.name}
                size="small"
                variant="outlined"
                sx={{ borderRadius: 2, fontSize: 12 }}
              />
            ))}
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
          <StyledIconButton
            color="error"
            onClick={handleDelete}
            sx={{
              bgcolor: "error.light",
              "&:hover": { bgcolor: "error.main", color: "white" },
            }}
          >
            <DeleteIcon fontSize="small" />
          </StyledIconButton>
          <StyledIconButton
            color="primary"
            onClick={handleView}
            sx={{
              bgcolor: "primary.light",
              "&:hover": { bgcolor: "primary.main", color: "white" },
            }}
          >
            <VisibilityIcon fontSize="small" />
          </StyledIconButton>
        </Box>
      </CardActions>
    </StyledCard>
  );
});

export default NewsItem;
