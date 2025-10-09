from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"statuses", views.StatusViewSet)
router.register(r"transaction-types", views.TransactionTypeViewSet)
router.register(r"categories", views.CategoryViewSet)
router.register(r"subcategories", views.SubcategoryViewSet)
router.register(r"transactions", views.TransactionViewSet)

urlpatterns = [
    path("api/v1/", include(router.urls)),
    path("", views.index, name="index"),
    path("references/", views.references, name="references"),
]
