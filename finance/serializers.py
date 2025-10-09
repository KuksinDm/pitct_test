from rest_framework import serializers

from .models import Category, Status, Subcategory, Transaction, TransactionType


class StatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Status
        fields = ["id", "name", "created_at"]
        read_only_fields = ["created_at"]


class TransactionTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = TransactionType
        fields = ["id", "name", "direction", "created_at"]
        read_only_fields = ["created_at"]


class CategorySerializer(serializers.ModelSerializer):
    transaction_type_name = serializers.CharField(
        source="transaction_type.name", read_only=True
    )

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "transaction_type",
            "transaction_type_name",
            "created_at",
        ]
        read_only_fields = ["created_at"]


class SubcategorySerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    transaction_type_name = serializers.CharField(
        source="category.transaction_type.name", read_only=True
    )

    class Meta:
        model = Subcategory
        fields = [
            "id",
            "name",
            "category",
            "category_name",
            "transaction_type_name",
            "created_at",
        ]
        read_only_fields = ["created_at"]


class TransactionSerializer(serializers.ModelSerializer):
    status_name = serializers.CharField(source="status.name", read_only=True)
    transaction_type_name = serializers.CharField(
        source="transaction_type.name", read_only=True
    )
    category_name = serializers.CharField(source="category.name", read_only=True)
    subcategory_name = serializers.CharField(source="subcategory.name", read_only=True)
    signed_amount = serializers.ReadOnlyField()

    class Meta:
        model = Transaction
        fields = [
            "id",
            "date",
            "status",
            "status_name",
            "transaction_type",
            "transaction_type_name",
            "category",
            "category_name",
            "subcategory",
            "subcategory_name",
            "amount",
            "signed_amount",
            "comment",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def validate(self, data):
        """Валидация зависимостей"""
        if "category" in data and "transaction_type" in data:
            if data["category"].transaction_type != data["transaction_type"]:
                raise serializers.ValidationError({
                    "category": "Категория должна "
                    "соответствовать выбранному типу операции"
                })

        if "subcategory" in data and "category" in data:
            if data["subcategory"].category != data["category"]:
                raise serializers.ValidationError({
                    "subcategory": "Подкатегория должна "
                    "соответствовать выбранной категории"
                })

        return data
