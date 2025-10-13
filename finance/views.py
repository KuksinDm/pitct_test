from django.shortcuts import render
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets

from .filters import TransactionFilter
from .models import Category, Status, Subcategory, Transaction, TransactionType
from .schema import (
    category_schema,
    status_schema,
    subcategory_schema,
    transaction_schema,
    transaction_type_schema,
)
from .serializers import (
    CategorySerializer,
    StatusSerializer,
    SubcategorySerializer,
    TransactionSerializer,
    TransactionTypeSerializer,
)


@status_schema
class StatusViewSet(viewsets.ModelViewSet):
    queryset = Status.objects.all()
    serializer_class = StatusSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["name"]
    ordering_fields = ["name", "created_at"]
    ordering = ["name"]
    http_method_names = ["get", "post", "patch", "delete"]


@transaction_type_schema
class TransactionTypeViewSet(viewsets.ModelViewSet):
    queryset = TransactionType.objects.all()
    serializer_class = TransactionTypeSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["name"]
    ordering_fields = ["name", "created_at"]
    ordering = ["name"]
    http_method_names = ["get", "post", "patch", "delete"]


@category_schema
class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.select_related("transaction_type")
    serializer_class = CategorySerializer
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["transaction_type"]
    search_fields = ["name"]
    ordering_fields = ["name", "created_at", "transaction_type"]
    ordering = ["transaction_type", "name"]
    http_method_names = ["get", "post", "patch", "delete"]


@subcategory_schema
class SubcategoryViewSet(viewsets.ModelViewSet):
    queryset = Subcategory.objects.select_related("category__transaction_type")
    serializer_class = SubcategorySerializer
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["category", "category__transaction_type"]
    search_fields = ["name", "category__name"]
    ordering_fields = ["name", "created_at", "category"]
    ordering = ["category", "name"]
    http_method_names = ["get", "post", "patch", "delete"]

 
@transaction_schema
class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.select_related(
        "status", "transaction_type", "category", "subcategory"
    )
    serializer_class = TransactionSerializer
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_class = TransactionFilter
    search_fields = ["comment", "category__name", "subcategory__name"]
    ordering_fields = ["date", "amount", "created_at"]
    ordering = ["-date", "-created_at"]
    http_method_names = ["get", "post", "patch", "delete"]


# ---Фронтенд
def index(request):
    """Главная страница - загружается через API"""
    return render(request, "finance/index.html")


def references(request):
    """Страница управления справочниками"""
    return render(request, "finance/references.html")
