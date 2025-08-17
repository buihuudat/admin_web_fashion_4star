import {
  Box,
  Button,
  CircularProgress,
  FormControlLabel,
  Grid,
  Modal,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { LoadingButton } from "@mui/lab";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { CategoryType } from "../../../types/categoryType";
import { TagType } from "../../../types/tagType";
import { categoryActions } from "../../../actions/categoryActions";
import { tagActions } from "../../../actions/tagActions";
import { NotificationToast } from "../../../utils/handlers/NotificationToast";
import { RootState } from "../../../redux/store";
import {
  InitialProduct,
  NewProductType,
  ProductType,
} from "../../../types/productType";
import AddIcon from "@mui/icons-material/Add";
import { setProductModal } from "../../../redux/slices/productSlice";
import { getBaseImage } from "../../../utils/handlers/getBaseImage";
import { productActions } from "../../../actions/productActions";
import { imageUpload } from "../../../utils/handlers/imageUploadClound";
import ProductEditor from "../../../components/common/Editor";
import SelectCategory from "../../../components/SelectCategory";
import SelectTags from "../../../components/SelectTags";
import SelectShop from "../../../components/SelectShop";
import SelectUnit from "../../../components/SelectUnit";
import { UnitType } from "../../../types/unitType";
import { Skeleton } from "@mui/material"; // Sử dụng Skeleton từ MUI thay vì antd-mobile
import { unitActions } from "../../../actions/unitActions";

const style = {
  position: "absolute" as "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  bgcolor: "background.paper",
  boxShadow: 24,
  outline: "none",
  borderRadius: 2,
  p: 3,
  width: { xs: "90%", sm: "80%", md: "600px" }, // Responsive width
  maxHeight: "90vh",
  display: "flex",
  flexDirection: "column",
  overflowY: "auto",
};

const initialError = {
  title: "",
  category: "",
  description: "",
  tag: "",
  discount: "",
  price: "",
  unit: "",
  brand: "",
  quantity: "",
};

const ProductModal = () => {
  const { open, data } = useAppSelector(
    (state: RootState) => state.product.modal
  );
  const dispatch = useAppDispatch();

  useEffect(() => {
    setProduct(data || InitialProduct);
    setShopSelected(data?.shop._id!);
    setStatus(data?.status!);
  }, [data]);

  useEffect(() => {
    const fetchData = async () => {
      const [categories, tags, units] = await Promise.all([
        dispatch(categoryActions.gets()).unwrap(),
        dispatch(tagActions.gets()).unwrap(),
        dispatch(unitActions.gets()).unwrap(),
      ]);
      if (categories && tags && units) {
        setDataSelect({ categories, tags, units });
      }
    };
    fetchData();
  }, [dispatch]);

  const [isLoading, setIsLoading] = useState(false);
  const [product, setProduct] = useState<ProductType>(data || InitialProduct);
  const [errText, setErrText] = useState(initialError);
  const [description, setDescription] = useState<string>(() =>
    data ? data.description : ""
  );
  const [category, setCategory] = useState<string>(() =>
    data ? data.category : ""
  );
  const [unit, setUnit] = useState<string>(() => (data ? data.unit : ""));
  const [tagsSelected, setTagsSelected] = useState<string[]>([]);
  const [shopSelected, setShopSelected] = useState<string>(() =>
    data ? (data.shop._id as string) : ""
  );
  const [tags, setTags] = useState<TagType[]>(() => (data ? data.tags : []));
  const [dataSelect, setDataSelect] = useState<any>({
    categories: [],
    tags: [],
    units: [],
  });
  const [status, setStatus] = useState(data ? data.status : true);

  const handleClose = useCallback(() => {
    setErrText(initialError);
    setProduct(InitialProduct);
    setTags([]);
    setShopSelected("");
    setCategory("");
    setDescription("");
    setTagsSelected([]);
    setUnit("");
    setStatus(true);
    setIsLoading(false);
    dispatch(setProductModal({ open: false }));
  }, [dispatch]);

  const handleCategorySelect = useCallback((e: string) => setCategory(e), []);
  const handleTagsSelect = useCallback((e: any) => {
    setTagsSelected(e);
    setTags(e.map((name: string) => ({ name })));
  }, []);
  const handleSelectUnit = useCallback((e: string) => setUnit(e), []);

  const handleAddImages = async (e: ChangeEvent<HTMLInputElement>) => {
    const images = await getBaseImage(e);
    if (images && images.length > 6) {
      NotificationToast({
        message: "The maximum number of images allowed is 6",
        type: "warning",
      });
      return;
    }
    images?.length &&
      images?.forEach(({ data }: { data: any }) => {
        setProduct((prevProduct) => ({
          ...prevProduct,
          images: [...prevProduct.images, data],
        }));
      });
  };

  const handleRemoveImage = useCallback(
    (index: number) => {
      const newImages = [...product.images];
      newImages.splice(index, 1);
      setProduct((prev) => ({
        ...prev,
        images: newImages,
      }));
    },
    [product.images]
  );

  const handleCreateProduct = useCallback(
    async (e: ChangeEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      let newProduct: NewProductType = {
        images: product.images,
        title: formData.get("title") as string,
        description,
        price: Number(formData.get("price")),
        discount: Number(formData.get("discount")),
        brand: formData.get("brand") as string,
        quantity: Number(formData.get("quantity")),
        category: category === "" ? dataSelect.categories[0].name : category,
        unit,
        tags,
        status,
        shop: shopSelected,
      };

      let err = false;
      if (!newProduct.images.length) {
        NotificationToast({
          message: "You haven't selected a photo yet",
          type: "error",
        });
        err = true;
      }
      if (newProduct.title.length < 3 || newProduct.title.length > 100) {
        setErrText((prev) => ({
          ...prev,
          title: "Title must be between 3 and 100 characters long.",
        }));
        err = true;
      }
      if (newProduct.brand.length < 3 || newProduct.brand.length > 50) {
        setErrText((prev) => ({
          ...prev,
          brand: "Brand must be between 3 and 50 characters long.",
        }));
        err = true;
      }
      if (newProduct.description.length < 100) {
        NotificationToast({
          message: "Description must be at least 100 characters.",
          type: "error",
        });
        err = true;
      }
      if (newProduct.price < 0) {
        setErrText((prev) => ({
          ...prev,
          price: "Invalid price.",
        }));
        err = true;
      }
      if (newProduct.discount < 0 || newProduct.discount > 100) {
        setErrText((prev) => ({
          ...prev,
          discount: "Discount must be between 0 and 100.",
        }));
        err = true;
      }
      if (newProduct.quantity < 0) {
        setErrText((prev) => ({
          ...prev,
          quantity: "Invalid quantity.",
        }));
        err = true;
      }
      if (!newProduct.tags.length) {
        setErrText((prev) => ({
          ...prev,
          tag: "You haven't selected a tag yet.",
        }));
        err = true;
      }
      if (err) return;
      setIsLoading(true);
      setErrText(initialError);

      newProduct = {
        ...newProduct,
        images: await Promise.all(
          product.images.map((image) => imageUpload(image))
        ),
      };

      await dispatch(productActions.create(newProduct))
        .unwrap()
        .then(() => {
          setErrText(initialError);
          setProduct(InitialProduct);
          setTags([]);
          setShopSelected("");
          setCategory("");
          setDescription("");
          setTagsSelected([]);
          setIsLoading(false);
          dispatch(setProductModal({ open: false }));
        })
        .catch((err: any) => {
          err?.errors &&
            err.errors.forEach((e: any) => {
              switch (e.path) {
                case "title":
                  setErrText((prev) => ({ ...prev, title: e.msg }));
                  break;
                case "description":
                  NotificationToast({ message: e.msg, type: "error" });
                  break;
              }
            });
        })
        .finally(() => setIsLoading(false));
    },
    [
      status,
      unit,
      dispatch,
      category,
      description,
      shopSelected,
      tags,
      dataSelect.categories,
      product,
    ]
  );

  const handleUpdateProduct = useCallback(
    async (e: ChangeEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      let newProduct: NewProductType = {
        images: data?.images!,
        title: (formData.get("title") as string) || data?.title!,
        description: description || data?.description!,
        price: Number(formData.get("price")) || data?.lastPrice!,
        discount: Number(formData.get("discount")) || data?.discount!,
        brand: (formData.get("brand") as string) || data?.brand!,
        quantity: Number(formData.get("quantity")) || data?.quantity!,
        category: category === "" ? data?.category! : category,
        unit: unit || data?.unit!,
        tags: tags.length ? tags : data?.tags!,
        status,
        shop: shopSelected || data?.shop._id!,
      };

      let err = false;
      if (!newProduct.images.length) {
        NotificationToast({
          message: "You haven't selected a photo yet",
          type: "error",
        });
        err = true;
      }
      if (newProduct.title.length < 3 || newProduct.title.length > 100) {
        setErrText((prev) => ({
          ...prev,
          title: "Title must be between 3 and 100 characters long.",
        }));
        err = true;
      }
      if (newProduct.brand.length < 3 || newProduct.brand.length > 50) {
        setErrText((prev) => ({
          ...prev,
          brand: "Brand must be between 3 and 50 characters long.",
        }));
        err = true;
      }
      if (newProduct.description.length < 100) {
        NotificationToast({
          message: "Description must be at least 100 characters.",
          type: "error",
        });
        err = true;
      }
      if (newProduct.price < 0) {
        setErrText((prev) => ({
          ...prev,
          price: "Invalid price.",
        }));
        err = true;
      }
      if (newProduct.discount < 0 || newProduct.discount > 100) {
        setErrText((prev) => ({
          ...prev,
          discount: "Discount must be between 0 and 100.",
        }));
        err = true;
      }
      if (newProduct.quantity < 0) {
        setErrText((prev) => ({
          ...prev,
          quantity: "Invalid quantity.",
        }));
        err = true;
      }
      if (!newProduct.tags.length) {
        setErrText((prev) => ({
          ...prev,
          tag: "You haven't selected a tag yet.",
        }));
        err = true;
      }
      if (err) return;
      setErrText(initialError);
      setIsLoading(true);

      newProduct = {
        ...newProduct,
        _id: data?._id!,
        images: product.images.length
          ? await Promise.all(product.images.map((image) => imageUpload(image)))
          : data?.images!,
      };

      await dispatch(productActions.update(newProduct))
        .unwrap()
        .then(() => {
          setErrText(initialError);
          setProduct(InitialProduct);
          setTags([]);
          setShopSelected("");
          setCategory("");
          setDescription("");
          setTagsSelected([]);
          setIsLoading(false);
          dispatch(setProductModal({ open: false }));
        })
        .catch((err: any) => {
          err?.errors &&
            err.errors.forEach((e: any) => {
              switch (e.path) {
                case "title":
                  setErrText((prev) => ({ ...prev, title: e.msg }));
                  break;
                case "description":
                  NotificationToast({ message: e.msg, type: "error" });
                  break;
              }
            });
        })
        .finally(() => setIsLoading(false));
    },
    [
      category,
      data,
      description,
      dispatch,
      product.images,
      shopSelected,
      status,
      tags,
      unit,
    ]
  );

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Box
        sx={style}
        component="form"
        onSubmit={data ? handleUpdateProduct : handleCreateProduct}
      >
        <Typography align="center" fontWeight={600} fontSize={28} mb={2}>
          {data ? "Update" : "Create"} Product
        </Typography>

        <Grid container spacing={2}>
          {/* Hình ảnh */}
          <Grid item xs={12}>
            <Box
              sx={{
                display: "flex",
                gap: 2,
                overflowX: "auto",
                alignItems: "center",
                p: 1,
                border: "1px dashed grey",
                borderRadius: 1,
              }}
            >
              {(data?.images || product.images).map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt="product"
                  onClick={() => handleRemoveImage(index)}
                  style={{
                    width: "auto",
                    maxHeight: 150,
                    objectFit: "cover",
                    cursor: "pointer",
                    borderRadius: 4,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                />
              ))}
              {product.images.length < 6 && (
                <label
                  htmlFor="contained-button-file"
                  style={{ cursor: "pointer" }}
                >
                  <input
                    accept="image/*"
                    id="contained-button-file"
                    hidden
                    type="file"
                    onChange={handleAddImages}
                    multiple
                  />
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "green",
                      width: 150,
                      height: 150,
                      border: "2px dashed green",
                      borderRadius: 4,
                      "&:hover": { bgcolor: "rgba(0, 128, 0, 0.1)" },
                    }}
                  >
                    <Typography align="center" fontWeight={500}>
                      <AddIcon /> Add Images
                    </Typography>
                  </Box>
                </label>
              )}
            </Box>
          </Grid>

          {/* Các trường nhập liệu */}
          <Grid item xs={12}>
            <SelectShop
              shopSelected={shopSelected}
              setShopSelected={setShopSelected}
            />
          </Grid>
          <Grid item xs={12}>
            <Tooltip title="Required" placement="top">
              <TextField
                fullWidth
                label="Title"
                name="title"
                defaultValue={data?.title ?? product.title}
                required
                error={errText.title !== ""}
                helperText={errText.title}
              />
            </Tooltip>
          </Grid>
          <Grid item xs={12}>
            <ProductEditor
              content={data?.description ?? description}
              setContent={setDescription}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Tooltip title="Required" placement="top">
              <TextField
                fullWidth
                label="Price"
                name="price"
                type="number"
                defaultValue={data?.price ?? product.price}
                required
                error={errText.price !== ""}
                helperText={errText.price}
              />
            </Tooltip>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Discount %"
              name="discount"
              type="number"
              defaultValue={data?.discount ?? product.discount}
              error={errText.discount !== ""}
              helperText={errText.discount}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Tooltip title="Required" placement="top">
              <TextField
                fullWidth
                label="Brand"
                name="brand"
                defaultValue={data?.brand ?? product.brand}
                required
                error={errText.brand !== ""}
                helperText={errText.brand}
              />
            </Tooltip>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Tooltip title="Required" placement="top">
              <TextField
                fullWidth
                label="Quantity"
                name="quantity"
                type="number"
                defaultValue={data?.quantity ?? product.quantity}
                required
                error={errText.quantity !== ""}
                helperText={errText.quantity}
              />
            </Tooltip>
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={<Switch checked={status} />}
              label={status ? "Active" : "Inactive"}
              onChange={() => setStatus(!status)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            {dataSelect.units.length ? (
              <SelectUnit
                data={dataSelect.units}
                errText={errText.unit}
                onChange={handleSelectUnit}
                value={data?.unit ?? unit}
              />
            ) : (
              <Skeleton variant="rectangular" height={56} />
            )}
          </Grid>
          <Grid item xs={12} sm={6}>
            {dataSelect.categories.length ? (
              <SelectCategory
                data={dataSelect.categories}
                errText={errText.category}
                onChange={handleCategorySelect}
                value={data?.category ?? category}
              />
            ) : (
              <Skeleton variant="rectangular" height={56} />
            )}
          </Grid>
          <Grid item xs={12}>
            {dataSelect.tags.length ? (
              <SelectTags
                tagsData={dataSelect.tags}
                tagSelected={
                  !tagsSelected.length
                    ? data
                      ? data.tags.map((tag: TagType) => tag.name)
                      : []
                    : tagsSelected
                }
                handleSelectTags={handleTagsSelect}
                error={errText.tag}
              />
            ) : (
              <Skeleton variant="rectangular" height={56} />
            )}
          </Grid>

          {/* Nút hành động */}
          <Grid item xs={12} mt={3}>
            <Box display="flex" gap={2} justifyContent="center">
              <Button
                variant="outlined"
                color="warning"
                fullWidth
                onClick={handleClose}
                sx={{ maxWidth: 200 }}
              >
                Cancel
              </Button>
              <LoadingButton
                variant="contained"
                color="primary"
                fullWidth
                loading={isLoading}
                type="submit"
                sx={{ maxWidth: 200 }}
              >
                {data ? "Update" : "Create"}
              </LoadingButton>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
};

export default ProductModal;
