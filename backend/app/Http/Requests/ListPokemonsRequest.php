<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ListPokemonsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // public endpoint, no login
    }

    public function rules(): array
    {
        return [
            'page' => ['sometimes', 'integer', 'min:1'],
            'limit' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'search' => ['sometimes', 'nullable', 'string', 'max:50'],
        ];
    }
}