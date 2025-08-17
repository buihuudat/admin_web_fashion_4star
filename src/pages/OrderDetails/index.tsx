import {
  Box,
  Button,
  Paper,
  TextField,
  Typography,
  Stack,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { OrderItemType, OrderStatus, PayMethod } from "../../types/orderType";
import { formattedAmount } from "../../utils/handlers/formatMoney";
import moment from "moment";
import { mainColor } from "../../resources/color";
import OrderProductItem from "../Orders/components/OrderProductItem";
import { UserType, fullnameOfUser } from "../../types/userType";
import { useState } from "react";
import { orderActions } from "../../actions/orderActions";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import { LoadingButton } from "@mui/lab";

const OrderDetails = () => {
  const location = useLocation();
  const order: OrderItemType = location.state.order;
  const user: UserType = location.state.user;

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const admin = useAppSelector((state: RootState) => state.user.user);

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageErr, setMessageErr] = useState("");
  const [show, setShow] = useState(false);

  const handleSubmit = () => {
    setIsLoading(true);
    dispatch(
      orderActions.submitStatusOrder({
        adminId: admin._id!,
        userId: user._id!,
        orderId: order._id!,
        status: OrderStatus.access,
      })
    )
      .unwrap()
      .finally(() => {
        setIsLoading(false);
        navigate("/orders");
      });
  };

  const handleRefuse = () => {
    if (message.trim().length < 5) {
      setMessageErr("Lý do không hợp lệ (ít nhất 5 ký tự)");
      return;
    }

    dispatch(
      orderActions.submitStatusOrder({
        adminId: admin._id!,
        userId: user._id!,
        orderId: order._id!,
        status: OrderStatus.refuse,
        message,
      })
    );

    setMessageErr("");
    setShow(false);
    navigate("/orders");
  };

  return (
    <Box
      sx={{
        width: "100%",
        padding: 4,
        display: "flex",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 3,
      }}
    >
      {/* Left Panel: Order Summary */}
      <Paper
        sx={{
          flex: 1,
          minWidth: 600,
          padding: 3,
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        <Stack spacing={1}>
          <Typography>
            Mã đơn hàng: <i>#{order._id}</i>
          </Typography>
          <Typography>
            Trạng thái:{" "}
            <b style={{ textTransform: "capitalize" }}>{order.status}</b>
          </Typography>
        </Stack>

        <Box>
          <Typography variant="h6" gutterBottom>
            Thông tin thanh toán
          </Typography>
          <Typography>
            Phương thức:{" "}
            <b>
              {order.pay.method === PayMethod.lastPay
                ? "Thanh toán sau"
                : "Thanh toán online"}
            </b>
          </Typography>
          <Typography>
            Số tiền đã thanh toán: <b>{formattedAmount(order.pay.amount)}</b>
          </Typography>
        </Box>

        <Box>
          <Typography variant="h6" gutterBottom>
            Thời gian đặt hàng
          </Typography>
          <Typography>
            {moment(order.createdAt).format("MMMM Do YYYY, h:mm:ss a")}
          </Typography>
        </Box>

        <Box>
          <Typography variant="h6" gutterBottom>
            Tổng tiền hàng
          </Typography>
          <Typography fontSize={26} fontWeight={700} color={mainColor}>
            {formattedAmount(order.totalPrice)}
          </Typography>
        </Box>

        {/* Product List */}
        <Box
          sx={{
            maxHeight: 500,
            overflowY: "auto",
            pr: 1,
          }}
        >
          {order.products.map((product) => (
            <Paper key={product._id} elevation={4} sx={{ mb: 2 }}>
              <OrderProductItem {...product} />
            </Paper>
          ))}
        </Box>
      </Paper>

      {/* Right Panel: Customer Info & Actions */}
      <Box
        sx={{
          width: 380,
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        {/* Customer Info */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Thông tin khách hàng
          </Typography>
          <Typography>
            Họ tên: <b>{fullnameOfUser(user.fullname)}</b>
          </Typography>
          <Typography>
            SĐT: <b>{user.phone}</b>
          </Typography>
          <Typography>
            Email: <b>{user.email}</b>
          </Typography>
          <Typography>
            Đã tham gia: <b>{moment(user.createdAt).fromNow()}</b>
          </Typography>
        </Paper>

        {/* Address */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Địa chỉ giao hàng
          </Typography>
          <Typography>{order.address}</Typography>
        </Paper>

        {/* Action Buttons */}
        <Paper
          sx={{
            p: 3,
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <LoadingButton
            fullWidth
            variant="contained"
            loading={isLoading}
            onClick={handleSubmit}
          >
            Xác nhận đơn hàng
          </LoadingButton>

          {!show ? (
            <Button
              fullWidth
              variant="outlined"
              color="error"
              onClick={() => setShow(true)}
            >
              Từ chối đơn hàng
            </Button>
          ) : (
            <Stack spacing={2}>
              <TextField
                label="Lý do từ chối"
                multiline
                rows={3}
                fullWidth
                error={!!messageErr}
                helperText={messageErr}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <LoadingButton
                variant="contained"
                color="error"
                fullWidth
                onClick={handleRefuse}
              >
                Gửi lý do
              </LoadingButton>
              <Button
                variant="outlined"
                fullWidth
                color="warning"
                onClick={() => setShow(false)}
              >
                Huỷ bỏ
              </Button>
            </Stack>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default OrderDetails;
