from django.contrib import admin
from django.utils.html import format_html

from .models import Category, Status, Subcategory, Transaction, TransactionType


@admin.register(Status)
class StatusAdmin(admin.ModelAdmin):
    """Админка для статусов"""

    list_display = ["name", "created_at"]
    search_fields = ["name"]
    readonly_fields = ["created_at"]


@admin.register(TransactionType)
class TransactionTypeAdmin(admin.ModelAdmin):
    """Админка для типов операций"""

    list_display = ["name", "direction", "created_at"]
    list_filter = ["direction", "created_at"]
    search_fields = ["name"]
    readonly_fields = ["created_at"]


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    """Админка для категорий"""

    list_display = ["name", "transaction_type", "created_at"]
    list_filter = ["transaction_type", "created_at"]
    search_fields = ["name"]
    readonly_fields = ["created_at"]
    autocomplete_fields = ["transaction_type"]


@admin.register(Subcategory)
class SubcategoryAdmin(admin.ModelAdmin):
    """Админка для подкатегорий"""

    list_display = ["name", "category", "get_transaction_type", "created_at"]
    list_filter = ["category__transaction_type", "category", "created_at"]
    search_fields = ["name", "category__name"]
    readonly_fields = ["created_at"]
    autocomplete_fields = ["category"]

    def get_transaction_type(self, obj):
        return obj.category.transaction_type.name

    get_transaction_type.short_description = "Тип операции"
    get_transaction_type.admin_order_field = "category__transaction_type"


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    """Админка для транзакций"""

    list_display = [
        "date",
        "colored_amount",
        "transaction_type",
        "status",
        "category",
        "subcategory",
        "short_comment",
    ]
    list_filter = [
        "transaction_type",
        "status",
        "category",
        "subcategory",
        "date",
    ]
    search_fields = [
        "comment",
        "category__name",
        "subcategory__name",
    ]
    readonly_fields = ["created_at", "updated_at"]
    date_hierarchy = "date"

    fieldsets = (
        ("Основная информация", {"fields": ("date", "status")}),
        ("Категоризация", {"fields": ("transaction_type", "category", "subcategory")}),
        ("Финансы", {"fields": ("amount", "comment")}),
        (
            "Системная информация",
            {"fields": ("created_at", "updated_at"), "classes": ("collapse",)},
        ),
    )

    autocomplete_fields = ["category", "subcategory"]

    def colored_amount(self, obj):
        val = obj.signed_amount
        color = "#28a745" if val > 0 else "#dc3545"
        return format_html(
            '<span style="color: {}; font-weight: bold;">{} ₽</span>', color, val
        )

    colored_amount.short_description = "Сумма"
    colored_amount.admin_order_field = "amount"

    def short_comment(self, obj):
        """Короткий комментарий"""
        if obj.comment:
            return obj.comment[:50] + "..." if len(obj.comment) > 50 else obj.comment
        return "-"

    short_comment.short_description = "Комментарий"

    def get_queryset(self, request):
        """Оптимизация запросов"""
        qs = super().get_queryset(request)
        return qs.select_related(
            "status", "transaction_type", "category", "subcategory"
        )
